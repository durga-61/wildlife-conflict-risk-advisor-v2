"""
SQLAlchemy ORM models for the wildlife conflict database.
"""

from datetime import datetime, date

from sqlalchemy import (
    Column, Integer, String, Float, Text, Boolean, Date, DateTime,
    ForeignKey,
)
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()


class Species(Base):
    __tablename__ = "species"

    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(50), unique=True, nullable=False, index=True)
    common_name = Column(String(100), nullable=False)
    scientific_name = Column(String(150), nullable=False)
    icon = Column(String(50), nullable=False)

    incidents = relationship("Incident", back_populates="species")

    def __repr__(self):
        return f"<Species {self.key}>"


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    species_id = Column(Integer, ForeignKey("species.id"), nullable=False, index=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    region_name = Column(String(200), nullable=True)
    date_reported = Column(Date, nullable=False, default=date.today)
    season = Column(String(50), nullable=True)
    severity = Column(String(20), nullable=False, default="medium")
    description = Column(Text, nullable=True)
    photo_url = Column(String(500), nullable=True)
    reported_by = Column(String(100), nullable=True)
    verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    species = relationship("Species", back_populates="incidents")

    def __repr__(self):
        return f"<Incident {self.id} species={self.species_id}>"


class User(Base):
    """User model with auth fields."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, nullable=False, index=True)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(30), default="villager")  # villager | staff | admin
    home_latitude = Column(Float, nullable=True)
    home_longitude = Column(Float, nullable=True)
    region = Column(String(200), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<User {self.email} role={self.role}>"

