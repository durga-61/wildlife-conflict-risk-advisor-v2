"""
IBM watsonx Orchestrate integration.

IBM Cloud API keys are not sent directly as Bearer tokens — they must first
be exchanged for a short-lived IAM access token via IBM's identity service.
This module handles that exchange (and caches the token until it expires),
then calls the deployed watsonx Orchestrate agent endpoint.

Configure WATSONX_ORCHESTRATE_URL and WATSONX_ORCHESTRATE_API_KEY in
backend/.env — see .env.example for exactly where to find these values in
the IBM Cloud console.

If these are not set, /api/ask falls back to the local knowledge-base
lookup in risk_engine.py so the app still runs without any IBM credentials.
"""

import os
import time
import requests

IAM_TOKEN_URL = "https://iam.cloud.ibm.com/identity/token"

WATSONX_URL = os.getenv("WATSONX_ORCHESTRATE_URL", "")
WATSONX_API_KEY = os.getenv("WATSONX_ORCHESTRATE_API_KEY", "")

_cached_token = None
_cached_token_expiry = 0


def is_configured() -> bool:
    return bool(WATSONX_URL and WATSONX_API_KEY)


def _get_access_token() -> str:
    """
    Exchanges the IBM Cloud API key for a short-lived IAM access token.
    Tokens are cached in-process and refreshed a minute before they expire.
    """
    global _cached_token, _cached_token_expiry

    if _cached_token and time.time() < _cached_token_expiry - 60:
        return _cached_token

    response = requests.post(
        IAM_TOKEN_URL,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        data={
            "grant_type": "urn:ibm:params:oauth:grant-type:apikey",
            "apikey": WATSONX_API_KEY,
        },
        timeout=15,
    )
    response.raise_for_status()
    data = response.json()

    _cached_token = data["access_token"]
    _cached_token_expiry = time.time() + data.get("expires_in", 3600)
    return _cached_token


def ask_granite(question: str) -> str:
    """
    Sends a question to the deployed watsonx Orchestrate agent and returns
    its response text. Raises on failure so the caller (/api/ask) can fall
    back to the local knowledge base gracefully.
    """
    if not is_configured():
        raise RuntimeError("watsonx Orchestrate is not configured")

    token = _get_access_token()

    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    payload = {"input": question}

    response = requests.post(WATSONX_URL, headers=headers, json=payload, timeout=30)
    response.raise_for_status()
    data = response.json()

    # Response shape can vary slightly by deployment channel; adjust the
    # keys below to match your agent's actual response format if needed.
    return data.get("output") or data.get("answer") or data.get("response") or str(data)
