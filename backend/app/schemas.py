"""
Pydantic request / response schemas for all API endpoints.

This extends the original models.py with new schemas for incidents
and the enhanced risk assessment response.
"""

from datetime import date, datetime
from pydantic import BaseModel, Field
from typing import List, Optional, Literal


# ── Risk Assessment ──────────────────────────────────────────────

class AssessRequest(BaseModel):
    species: str = Field(..., description="Species key, e.g. 'elephant', 'leopard'")
    season: str = Field(..., description="Season key, e.g. 'harvest', 'dry'")
    region: Optional[str] = Field(None, description="Free-text region/location label")
    latitude: Optional[float] = Field(None, description="Latitude for dynamic risk lookup")
    longitude: Optional[float] = Field(None, description="Longitude for dynamic risk lookup")
    recent_sighting: bool = Field(False, description="Was there a confirmed sighting/incident in the last 1-2 weeks?")
    repeated_incidents: bool = Field(False, description="Have there been repeated incidents, not just one isolated report?")
    preventive_measures_in_place: bool = Field(False, description="Are standard preventive measures already active (fencing, secured waste, enclosed livestock, etc.)?")
    notes: Optional[str] = Field(None, description="Optional free-text context")


class AssessResponse(BaseModel):
    species: str
    species_display_name: str
    scientific_name: str
    season_label: str
    risk_level: Literal["High", "Medium", "Low"]
    reason: str
    warning_signs: List[str]
    recommended_actions: List[str]
    response_steps: List[str]
    source: Literal["rule_engine", "granite", "dynamic"]
    nearby_incident_count: int = 0
    data_source: Literal["dynamic", "rule_engine"] = "rule_engine"


# ── Q&A ──────────────────────────────────────────────────────────

class AskRequest(BaseModel):
    question: str = Field(..., min_length=3)


class AskResponse(BaseModel):
    answer: str
    source: Literal["rule_engine", "granite"]


# ── Species ──────────────────────────────────────────────────────

class SpeciesSummary(BaseModel):
    key: str
    display_name: str
    scientific_name: str
    icon: str
    triggers: List[str]


# ── Incidents ────────────────────────────────────────────────────

class IncidentCreate(BaseModel):
    species: str = Field(..., description="Species key, e.g. 'elephant'")
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    region_name: Optional[str] = Field(None, max_length=200)
    date_reported: date = Field(default_factory=date.today)
    season: Optional[str] = None
    severity: Literal["low", "medium", "high"] = "medium"
    description: Optional[str] = None
    reported_by: Optional[str] = None


class IncidentResponse(BaseModel):
    id: int
    species_key: str
    species_display_name: str
    latitude: Optional[float]
    longitude: Optional[float]
    region_name: Optional[str]
    date_reported: date
    season: Optional[str]
    severity: str
    description: Optional[str]
    photo_url: Optional[str]
    reported_by: Optional[str]
    verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


class IncidentListResponse(BaseModel):
    incidents: List[IncidentResponse]
    total: int


# ── Auth & Users ──────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    region: Optional[str] = None
    home_latitude: Optional[float] = None
    home_longitude: Optional[float] = None


class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str
    region: Optional[str]
    home_latitude: Optional[float]
    home_longitude: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user: UserResponse


# ── Analytics ─────────────────────────────────────────────────────

class SeverityCount(BaseModel):
    severity: str
    count: int


class SpeciesCount(BaseModel):
    species_name: str
    count: int


class SystemAnalytics(BaseModel):
    total_incidents: int
    unverified_incidents: int
    severity_distribution: List[SeverityCount]
    species_distribution: List[SpeciesCount]

