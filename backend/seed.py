"""
Seed the database with initial species data from the knowledge base.

Run once after creating the database:
    python seed.py

Idempotent — skips species that already exist.
"""

import sys
import os

# Ensure the app package is importable
sys.path.insert(0, os.path.dirname(__file__))

from app.database import engine, SessionLocal, init_db
from app.db_models import Species, User
from app.data.knowledge_base import SPECIES
from app.services.auth import get_password_hash


def seed():
    init_db()
    db = SessionLocal()

    try:
        # Seed species
        added_species = 0
        for key, data in SPECIES.items():
            existing = db.query(Species).filter(Species.key == key).first()
            if existing:
                print(f"  [OK] Species {key} already exists, skipping")
                continue

            species = Species(
                key=key,
                common_name=data["display_name"],
                scientific_name=data["scientific_name"],
                icon=data["icon"],
            )
            db.add(species)
            added_species += 1
            print(f"  + Species {key} ({data['display_name']})")

        # Seed test users
        test_users = [
            {"email": "villager@advisor.com", "name": "Vijay Villager", "role": "villager", "region": "Wayanad Valley"},
            {"email": "staff@advisor.com", "name": "Officer Suresh", "role": "staff", "region": "South Range Office"},
            {"email": "admin@advisor.com", "name": "Aditya Admin", "role": "admin", "region": "HQ"},
        ]

        added_users = 0
        for u in test_users:
            existing = db.query(User).filter(User.email == u["email"]).first()
            if existing:
                print(f"  [OK] User {u['email']} already exists, skipping")
                continue

            user = User(
                email=u["email"],
                name=u["name"],
                role=u["role"],
                region=u["region"],
                hashed_password=get_password_hash("password123"),
            )
            db.add(user)
            added_users += 1
            print(f"  + User {u['email']} (role: {u['role']})")

        db.commit()
        print(f"\nDone. Added {added_species} species, {added_users} test users.")

    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding species and user data...\n")
    seed()
