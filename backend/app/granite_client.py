"""
Optional IBM watsonx Orchestrate integration.

If WATSONX_ORCHESTRATE_URL and WATSONX_ORCHESTRATE_API_KEY are set in the
environment (see .env.example), free-text questions sent to /api/ask are
forwarded to your deployed watsonx Orchestrate agent (the "Wildlife Conflict
Risk Advisor" agent configured per the implementation guide) instead of the
local keyword-matching fallback.

This keeps the project fully runnable without any IBM credentials (for demo
/ grading / GitHub visitors), while supporting the real Granite-powered
agent when credentials are available.
"""

import os
import requests

WATSONX_URL = os.getenv("WATSONX_ORCHESTRATE_URL", "")
WATSONX_API_KEY = os.getenv("WATSONX_ORCHESTRATE_API_KEY", "")


def is_configured() -> bool:
    return bool(WATSONX_URL and WATSONX_API_KEY)


def ask_granite(question: str) -> str:
    """
    Sends a question to the deployed watsonx Orchestrate agent.
    Raises an exception on failure so the caller can fall back gracefully.
    """
    if not is_configured():
        raise RuntimeError("watsonx Orchestrate is not configured")

    headers = {
        "Authorization": f"Bearer {WATSONX_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {"input": question}

    response = requests.post(WATSONX_URL, headers=headers, json=payload, timeout=30)
    response.raise_for_status()
    data = response.json()

    # Response shape depends on your Orchestrate deployment; adjust as needed.
    return data.get("output") or data.get("answer") or str(data)
