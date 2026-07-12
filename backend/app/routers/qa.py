"""
Q&A and health-check routes.
"""

from fastapi import APIRouter

from app.schemas import AskRequest, AskResponse
from app import granite_client
from app.services.risk_engine import answer_from_knowledge_base

router = APIRouter(prefix="/api", tags=["qa"])


@router.get("/health")
def health():
    """Health check — reports whether watsonx Orchestrate is configured."""
    return {
        "status": "ok",
        "granite_configured": granite_client.is_configured(),
    }


@router.post("/ask", response_model=AskResponse)
def post_ask(req: AskRequest):
    """
    Answer a free-text question. Routes through IBM watsonx Granite when
    configured, otherwise falls back to the local keyword-matched knowledge base.
    """
    if granite_client.is_configured():
        try:
            answer = granite_client.ask_granite(req.question)
            return AskResponse(answer=answer, source="granite")
        except Exception:
            # Fall back gracefully rather than failing the request
            pass

    answer = answer_from_knowledge_base(req.question)
    return AskResponse(answer=answer, source="rule_engine")
