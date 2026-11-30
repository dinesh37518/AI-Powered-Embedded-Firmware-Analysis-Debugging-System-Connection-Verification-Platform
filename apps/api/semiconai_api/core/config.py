"""Server-side configuration for SemiconAI FastAPI backend.

Security invariant: Reads root .env server-side. Secrets such as GEMINI_API_KEY
must never be returned in HTTP responses or exposed to browser code.
"""

from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


ROOT_ENV_PATH = Path(__file__).resolve().parents[4] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV_PATH) if ROOT_ENV_PATH.exists() else None,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "SemiconAI MCU Intelligence API"
    app_version: str = "0.4.0"
    vite_app_mode: str = "development"
    vite_supabase_url: str = ""
    vite_supabase_anon_key: str = ""
    gemini_api_key: str = ""
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ]

    @property
    def has_gemini_key(self) -> bool:
        return bool(self.gemini_api_key and not self.gemini_api_key.startswith("your-"))


settings = Settings()
