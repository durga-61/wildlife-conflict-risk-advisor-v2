"""
Incident reporting routes — submit, list, and manage wildlife conflict incidents.
"""

import os
import uuid
from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.schemas import IncidentCreate, IncidentResponse, IncidentListResponse
from app.db_models import Incident, Species, User
from app.database import get_db
from app.config import settings
from app.services.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/api", tags=["incidents"])


def _incident_to_response(inc: Incident) -> IncidentResponse:
    """Map an ORM Incident to its Pydantic response schema."""
    return IncidentResponse(
        id=inc.id,
        species_key=inc.species.key,
        species_display_name=inc.species.common_name,
        latitude=inc.latitude,
        longitude=inc.longitude,
        region_name=inc.region_name,
        date_reported=inc.date_reported,
        season=inc.season,
        severity=inc.severity,
        description=inc.description,
        photo_url=inc.photo_url,
        reported_by=inc.reported_by,
        verified=inc.verified,
        created_at=inc.created_at,
    )


@router.post("/incidents", response_model=IncidentResponse, status_code=201)
async def create_incident(
    species: str = Form(...),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    region_name: Optional[str] = Form(None),
    date_reported: Optional[date] = Form(None),
    season: Optional[str] = Form(None),
    severity: str = Form("medium"),
    description: Optional[str] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Submit a new wildlife conflict incident report.
    Accepts multipart form data (to support photo upload).
    """
    # Validate species
    species_key = species.strip().lower().replace(" ", "_")
    species_row = db.query(Species).filter(Species.key == species_key).first()
    if not species_row:
        raise HTTPException(status_code=400, detail=f"Unknown species '{species}'")

    # Must have at least a region name or coordinates
    if not region_name and (latitude is None or longitude is None):
        raise HTTPException(
            status_code=400,
            detail="Provide either a region name or latitude/longitude coordinates.",
        )

    # Validate severity
    if severity not in ("low", "medium", "high"):
        raise HTTPException(status_code=400, detail="Severity must be 'low', 'medium', or 'high'.")

    # Handle photo upload
    photo_url = None
    if photo and photo.filename:
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
        ext = os.path.splitext(photo.filename)[1] or ".jpg"
        filename = f"{uuid.uuid4().hex}{ext}"
        filepath = os.path.join(settings.UPLOAD_DIR, filename)
        content = await photo.read()
        with open(filepath, "wb") as f:
            f.write(content)
        photo_url = f"/uploads/{filename}"

    incident = Incident(
        species_id=species_row.id,
        latitude=latitude,
        longitude=longitude,
        region_name=region_name,
        date_reported=date_reported or date.today(),
        season=season,
        severity=severity,
        description=description,
        photo_url=photo_url,
        reported_by=current_user.email,
        verified=False,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    return _incident_to_response(incident)


@router.post("/incidents/json", response_model=IncidentResponse, status_code=201)
def create_incident_json(
    body: IncidentCreate,
    db: Session = Depends(get_db),
):
    """
    Submit a new incident via JSON body (no photo upload).
    Convenience endpoint for API testing.
    """
    species_key = body.species.strip().lower().replace(" ", "_")
    species_row = db.query(Species).filter(Species.key == species_key).first()
    if not species_row:
        raise HTTPException(status_code=400, detail=f"Unknown species '{body.species}'")

    if not body.region_name and (body.latitude is None or body.longitude is None):
        raise HTTPException(
            status_code=400,
            detail="Provide either a region name or latitude/longitude coordinates.",
        )

    incident = Incident(
        species_id=species_row.id,
        latitude=body.latitude,
        longitude=body.longitude,
        region_name=body.region_name,
        date_reported=body.date_reported,
        season=body.season,
        severity=body.severity,
        description=body.description,
        reported_by=body.reported_by,
        verified=False,
    )
    db.add(incident)
    db.commit()
    db.refresh(incident)

    return _incident_to_response(incident)


@router.get("/incidents", response_model=IncidentListResponse)
def list_incidents(
    species: Optional[str] = None,
    days: int = 90,
    verified_only: bool = False,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    """List incidents with optional filters."""
    query = db.query(Incident)

    if species:
        species_key = species.strip().lower().replace(" ", "_")
        species_row = db.query(Species).filter(Species.key == species_key).first()
        if species_row:
            query = query.filter(Incident.species_id == species_row.id)

    cutoff = date.today() - timedelta(days=days)
    query = query.filter(Incident.date_reported >= cutoff)

    if verified_only:
        query = query.filter(Incident.verified == True)  # noqa: E712

    total = query.count()
    incidents = (
        query
        .order_by(Incident.date_reported.desc(), Incident.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    return IncidentListResponse(
        incidents=[_incident_to_response(i) for i in incidents],
        total=total,
    )


@router.get("/incidents/{incident_id}", response_model=IncidentResponse)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    """Retrieve a single incident by ID."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return _incident_to_response(incident)


@router.patch("/incidents/{incident_id}/verify", response_model=IncidentResponse)
def verify_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["staff", "admin"])),
):
    """Mark an incident as verified (will require staff role in Phase 3)."""
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    incident.verified = True
    db.commit()
    db.refresh(incident)
    return _incident_to_response(incident)
