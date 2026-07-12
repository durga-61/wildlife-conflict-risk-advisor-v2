"""
Species routes — serves species list from the knowledge base,
cross-referenced with the database for incident linkage.
"""

from typing import List

from fastapi import APIRouter

from app.schemas import SpeciesSummary
from app.services.risk_engine import list_species

router = APIRouter(prefix="/api", tags=["species"])


@router.get("/species", response_model=List[SpeciesSummary])
def get_species():
    """Return all tracked species with their conflict triggers."""
    return list_species()
