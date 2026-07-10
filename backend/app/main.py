from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from app.models import AssessRequest, AssessResponse, AskRequest, AskResponse, SpeciesSummary
from app.risk_engine import assess_risk, list_species, answer_from_knowledge_base, UnknownSpeciesError, UnknownSeasonError
from app import granite_client

app = FastAPI(
    title="Human-Wildlife Conflict Risk Advisor API",
    description=(
        "Backend for the Human-Wildlife Conflict Risk Predictor + Granite Advisor. "
        "Provides a rule-based risk classification engine and optional IBM watsonx "
        "Orchestrate / Granite integration for free-text Q&A."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "granite_configured": granite_client.is_configured(),
    }


@app.get("/api/species", response_model=List[SpeciesSummary])
def get_species():
    return list_species()


@app.post("/api/assess", response_model=AssessResponse)
def post_assess(req: AssessRequest):
    try:
        return assess_risk(req)
    except (UnknownSpeciesError, UnknownSeasonError) as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.post("/api/ask", response_model=AskResponse)
def post_ask(req: AskRequest):
    if granite_client.is_configured():
        try:
            answer = granite_client.ask_granite(req.question)
            return AskResponse(answer=answer, source="granite")
        except Exception:
            # Fall back gracefully rather than failing the request
            pass

    answer = answer_from_knowledge_base(req.question)
    return AskResponse(answer=answer, source="rule_engine")
