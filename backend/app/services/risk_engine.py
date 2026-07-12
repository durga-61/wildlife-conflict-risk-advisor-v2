"""
Transparent, explainable rule-based risk engine + dynamic incident-based scoring.

The rule-based logic encodes the same "General Risk Assessment Framework" used
in the knowledge base / watsonx Orchestrate agent. When sufficient recent
incident data exists nearby, the dynamic scorer overrides the rule-based output
with a data-driven risk level.
"""

import math
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.data.knowledge_base import SPECIES, SEASON_LABELS, GENERAL_RESPONSE_STEPS
from app.schemas import AssessRequest, AssessResponse
from app.db_models import Incident, Species as SpeciesModel


class UnknownSpeciesError(ValueError):
    pass


class UnknownSeasonError(ValueError):
    pass


# ── Haversine distance ───────────────────────────────────────────

def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance between two points in kilometres."""
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2
         + math.cos(math.radians(lat1))
         * math.cos(math.radians(lat2))
         * math.sin(dlon / 2) ** 2)
    return R * 2 * math.asin(math.sqrt(a))


# ── Rule-based assessment (original logic) ───────────────────────

def assess_risk(req: AssessRequest) -> AssessResponse:
    """Pure rule-based risk classification — no DB required."""
    species_key = req.species.strip().lower().replace(" ", "_")
    season_key = req.season.strip().lower().replace(" ", "_")

    if species_key not in SPECIES:
        raise UnknownSpeciesError(
            f"Unknown species '{req.species}'. Valid options: {', '.join(SPECIES.keys())}"
        )
    if season_key not in SEASON_LABELS:
        raise UnknownSeasonError(
            f"Unknown season '{req.season}'. Valid options: {', '.join(SEASON_LABELS.keys())}"
        )

    profile = SPECIES[species_key]

    if season_key in profile["high_risk_seasons"]:
        season_tier = "high"
    elif season_key in profile["medium_risk_seasons"]:
        season_tier = "medium"
    else:
        season_tier = "low"

    # Core classification logic mirrors RISK_FRAMEWORK in the knowledge base.
    if season_tier == "high" and (req.recent_sighting or req.repeated_incidents) and not req.preventive_measures_in_place:
        level = "High"
    elif season_tier == "high" and (req.recent_sighting or req.repeated_incidents):
        level = "High" if req.repeated_incidents else "Medium"
    elif season_tier == "high" and not req.preventive_measures_in_place:
        level = "Medium"
    elif season_tier == "medium" and req.recent_sighting:
        level = "Medium"
    elif season_tier == "low" and not (req.recent_sighting or req.repeated_incidents):
        level = "Low"
    elif req.repeated_incidents:
        level = "High"
    elif req.recent_sighting:
        level = "Medium"
    else:
        level = "Low"

    reason_parts = []
    season_label = SEASON_LABELS[season_key]
    if season_tier == "high":
        reason_parts.append(f"{season_label} is a known high-activity period for {profile['display_name']}")
    elif season_tier == "medium":
        reason_parts.append(f"{season_label} is a moderate-activity period for {profile['display_name']}")
    else:
        reason_parts.append(f"{season_label} is typically a lower-activity period for {profile['display_name']}")

    if req.repeated_incidents:
        reason_parts.append("repeated incidents have been reported in the area")
    elif req.recent_sighting:
        reason_parts.append("a recent sighting/incident has been reported")
    else:
        reason_parts.append("no recent sightings or incidents have been reported")

    if req.preventive_measures_in_place:
        reason_parts.append("standard preventive measures are already in place")
    else:
        reason_parts.append("preventive measures do not appear to be fully in place")

    reason = "; ".join(reason_parts) + "."

    return AssessResponse(
        species=species_key,
        species_display_name=profile["display_name"],
        scientific_name=profile["scientific_name"],
        season_label=season_label,
        risk_level=level,
        reason=reason,
        warning_signs=profile["warning_signs"],
        recommended_actions=profile["mitigation"],
        response_steps=GENERAL_RESPONSE_STEPS,
        source="rule_engine",
        nearby_incident_count=0,
        data_source="rule_engine",
    )


# ── Dynamic (incident-based) assessment ──────────────────────────

def compute_dynamic_risk(
    req: AssessRequest,
    db: Session,
    radius_km: float = 15.0,
    lookback_days: int = 30,
) -> AssessResponse | None:
    """
    Query recent incidents near the given coordinates and compute a
    data-driven risk level. Returns None if there is insufficient data
    (< 3 nearby incidents), signalling the caller to fall back to the
    rule-based engine.
    """
    if req.latitude is None or req.longitude is None:
        return None

    species_key = req.species.strip().lower().replace(" ", "_")
    season_key = req.season.strip().lower().replace(" ", "_")

    if species_key not in SPECIES:
        raise UnknownSpeciesError(
            f"Unknown species '{req.species}'. Valid options: {', '.join(SPECIES.keys())}"
        )
    if season_key not in SEASON_LABELS:
        raise UnknownSeasonError(
            f"Unknown season '{req.season}'. Valid options: {', '.join(SEASON_LABELS.keys())}"
        )

    profile = SPECIES[species_key]
    season_label = SEASON_LABELS[season_key]

    # Find the species row in the DB
    species_row = db.query(SpeciesModel).filter(SpeciesModel.key == species_key).first()
    if not species_row:
        return None

    # Query incidents within the lookback window
    cutoff = date.today() - timedelta(days=lookback_days)
    candidates = (
        db.query(Incident)
        .filter(
            Incident.species_id == species_row.id,
            Incident.date_reported >= cutoff,
            Incident.latitude.isnot(None),
            Incident.longitude.isnot(None),
        )
        .all()
    )

    # Filter by radius using Haversine
    nearby = [
        inc for inc in candidates
        if haversine_km(req.latitude, req.longitude, inc.latitude, inc.longitude) <= radius_km
    ]

    count = len(nearby)
    if count < 3:
        return None  # Not enough data — caller should fall back to rule engine

    # Count severity weights
    high_count = sum(1 for i in nearby if i.severity == "high")
    verified_count = sum(1 for i in nearby if i.verified)

    # Seasonal adjustment
    if season_key in profile["high_risk_seasons"]:
        season_boost = 2
    elif season_key in profile["medium_risk_seasons"]:
        season_boost = 1
    else:
        season_boost = 0

    # Scoring: base on count + severity + season
    score = count + high_count + season_boost
    if score >= 8 or count >= 5:
        level = "High"
    elif score >= 5 or count >= 3:
        level = "Medium"
    else:
        level = "Low"

    reason_parts = [
        f"{count} incident(s) reported within {radius_km} km in the last {lookback_days} days",
    ]
    if high_count:
        reason_parts.append(f"{high_count} classified as high severity")
    if verified_count:
        reason_parts.append(f"{verified_count} verified by staff")

    if season_key in profile["high_risk_seasons"]:
        reason_parts.append(f"{season_label} is a known high-activity period for {profile['display_name']}")

    reason = "; ".join(reason_parts) + "."

    return AssessResponse(
        species=species_key,
        species_display_name=profile["display_name"],
        scientific_name=profile["scientific_name"],
        season_label=season_label,
        risk_level=level,
        reason=reason,
        warning_signs=profile["warning_signs"],
        recommended_actions=profile["mitigation"],
        response_steps=GENERAL_RESPONSE_STEPS,
        source="dynamic",
        nearby_incident_count=count,
        data_source="dynamic",
    )


# ── Knowledge base helpers (kept from original) ─────────────────

def list_species():
    """Return species summaries from the in-memory knowledge base."""
    return [
        {
            "key": key,
            "display_name": v["display_name"],
            "scientific_name": v["scientific_name"],
            "icon": v["icon"],
            "triggers": v["triggers"],
        }
        for key, v in SPECIES.items()
    ]


def answer_from_knowledge_base(question: str) -> str:
    """
    Lightweight fallback for free-text questions when no Granite/watsonx
    credentials are configured. Does simple keyword matching against the
    structured knowledge base so the app is fully functional out of the box.
    """
    q = question.lower()
    matched = [key for key, v in SPECIES.items() if key in q or v["display_name"].lower() in q]

    if not matched:
        return (
            "I can answer questions about elephants, leopards, sloth bears, wild boars, and "
            "monkeys — their conflict triggers, seasonal risk patterns, warning signs, and "
            "recommended preventive actions. Try asking about one of these species, or connect "
            "an IBM watsonx Orchestrate agent (see README) for open-ended Q&A."
        )

    lines = []
    for key in matched:
        p = SPECIES[key]
        lines.append(f"{p['display_name']} ({p['scientific_name']}):")
        lines.append("Triggers: " + "; ".join(p["triggers"]))
        lines.append("Warning signs: " + "; ".join(p["warning_signs"]))
        lines.append("Recommended actions: " + "; ".join(p["mitigation"]))
    return "\n".join(lines)
