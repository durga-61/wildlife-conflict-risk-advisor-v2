"""
Risk assessment routes — enhanced with dynamic incident-based scoring.
Falls back to the transparent rule-based engine when insufficient data
is available.
"""

from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from app.schemas import AssessRequest, AssessResponse
from app.database import get_db
from app.config import settings
from app.services.risk_engine import (
    assess_risk,
    compute_dynamic_risk,
    UnknownSpeciesError,
    UnknownSeasonError,
)

router = APIRouter(prefix="/api", tags=["risk"])


@router.post("/assess", response_model=AssessResponse)
def post_assess(req: AssessRequest, db: Session = Depends(get_db)):
    """
    Compute a risk assessment. If latitude/longitude are provided and
    enough nearby incidents exist, returns a data-driven result.
    Otherwise falls back to the explainable rule-based engine.
    """
    try:
        # Try dynamic assessment first when coordinates are available
        dynamic_result = compute_dynamic_risk(
            req, db,
            radius_km=settings.RISK_RADIUS_KM,
            lookback_days=settings.RISK_LOOKBACK_DAYS,
        )
        if dynamic_result is not None:
            return dynamic_result

        # Fall back to rule-based engine
        return assess_risk(req)

    except (UnknownSpeciesError, UnknownSeasonError) as e:
        raise HTTPException(status_code=400, detail=str(e))
