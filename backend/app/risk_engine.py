"""
Transparent, explainable rule-based risk engine.

This encodes the same "General Risk Assessment Framework" used in the
knowledge base / watsonx Orchestrate agent, so the assessment logic is
auditable and works even without a live Granite/LLM call. When IBM watsonx
credentials are configured (see granite_client.py), the /api/ask endpoint
additionally uses Granite for free-text questions; /api/assess always runs
through this engine first for consistent, structured output.
"""

from app.data.knowledge_base import SPECIES, SEASON_LABELS, RISK_FRAMEWORK, GENERAL_RESPONSE_STEPS
from app.models import AssessRequest, AssessResponse


class UnknownSpeciesError(ValueError):
    pass


class UnknownSeasonError(ValueError):
    pass


def assess_risk(req: AssessRequest) -> AssessResponse:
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
    )


def list_species():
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
