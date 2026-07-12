"""
Application settings loaded from environment variables / .env file.
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "sqlite:///./wildlife.db"

    # IBM watsonx Orchestrate (optional)
    WATSONX_ORCHESTRATE_URL: str = ""
    WATSONX_ORCHESTRATE_API_KEY: str = ""

    # Risk assessment tuning
    RISK_RADIUS_KM: float = 15.0
    RISK_LOOKBACK_DAYS: int = 30

    # File uploads
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")

    # JWT Authentication
    SECRET_KEY: str = "super-secret-wildlife-conflict-advisor-key-12345!"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    class Config:
        env_file = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
        extra = "ignore"


settings = Settings()
