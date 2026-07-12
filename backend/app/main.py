"""
Human-Wildlife Conflict Risk Advisor — FastAPI application entry point.

All route handlers live in app/routers/. This module wires up middleware,
routers, static file serving, and database initialization.
"""

import os

from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database import init_db
from app.routers import species, risk, qa, incidents, auth, admin

app = FastAPI(
    title="Human-Wildlife Conflict Risk Advisor API",
    description=(
        "Backend for the Human-Wildlife Conflict Risk Predictor + Granite Advisor. "
        "Provides a rule-based risk classification engine, incident reporting, and "
        "optional IBM watsonx Orchestrate / Granite integration for free-text Q&A."
    ),
    version="2.0.0",
    contact={"name": "Durga Prassad"},
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(species.router)
app.include_router(risk.router)
app.include_router(qa.router)
app.include_router(incidents.router)
app.include_router(auth.router)
app.include_router(admin.router)


@app.on_event("startup")
def on_startup():
    """Create database tables on first run."""
    init_db()


@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    return Response(status_code=204)


# Serve uploaded files
uploads_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../uploads"))
if os.path.exists(uploads_dir):
    app.mount("/uploads", StaticFiles(directory=uploads_dir), name="uploads")

# Serve the built frontend (production mode)
frontend_dist_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/dist"))
if os.path.exists(frontend_dist_path):
    app.mount("/", StaticFiles(directory=frontend_dist_path, html=True), name="frontend")
