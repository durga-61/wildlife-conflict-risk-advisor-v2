"""
Admin router — manage users, change roles, and retrieve aggregate analytics.
Only accessible to users with the 'admin' role.
"""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.db_models import User, Incident, Species
from app.schemas import UserResponse, SystemAnalytics, SeverityCount, SpeciesCount
from app.services.auth import RoleChecker

# Require 'admin' role for all routes in this router
router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
    dependencies=[Depends(RoleChecker(["admin"]))]
)


@router.get("/users", response_model=List[UserResponse])
def get_users(db: Session = Depends(get_db)):
    """List all registered users."""
    return db.query(User).order_by(User.created_at.desc()).all()


@router.patch("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(user_id: int, role: str, db: Session = Depends(get_db)):
    """Change the role of a user (villager | staff | admin)."""
    if role not in ("villager", "staff", "admin"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role. Must be 'villager', 'staff', or 'admin'."
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.role = role
    db.commit()
    db.refresh(user)
    return user


@router.get("/analytics", response_model=SystemAnalytics)
def get_analytics(db: Session = Depends(get_db)):
    """Retrieve conflict report counters and severity/species distributions."""
    total_incidents = db.query(Incident).count()
    unverified_incidents = db.query(Incident).filter(Incident.verified == False).count()  # noqa: E712

    # Query severity breakdown
    severity_query = (
        db.query(Incident.severity, func.count(Incident.id))
        .group_by(Incident.severity)
        .all()
    )
    severity_distribution = [
        SeverityCount(severity=sev, count=cnt) for sev, cnt in severity_query
    ]

    # Query species breakdown
    species_query = (
        db.query(Species.common_name, func.count(Incident.id))
        .join(Incident, Incident.species_id == Species.id)
        .group_by(Species.common_name)
        .all()
    )
    species_distribution = [
        SpeciesCount(species_name=name, count=cnt) for name, cnt in species_query
    ]

    return SystemAnalytics(
        total_incidents=total_incidents,
        unverified_incidents=unverified_incidents,
        severity_distribution=severity_distribution,
        species_distribution=species_distribution,
    )
