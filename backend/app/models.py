from pydantic import BaseModel, Field
from typing import List, Optional, Literal


class AssessRequest(BaseModel):
    species: str = Field(..., description="Species key, e.g. 'elephant', 'leopard'")
    season: str = Field(..., description="Season key, e.g. 'harvest', 'dry'")
    region: Optional[str] = Field(None, description="Free-text region/location label")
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
    source: Literal["rule_engine", "granite"]


class AskRequest(BaseModel):
    question: str = Field(..., min_length=3)


class AskResponse(BaseModel):
    answer: str
    source: Literal["rule_engine", "granite"]


class SpeciesSummary(BaseModel):
    key: str
    display_name: str
    scientific_name: str
    icon: str
    triggers: List[str]
