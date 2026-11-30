"""FastAPI application entrypoint for SemiconAI Phase 04."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .mcu.catalog import list_all_profiles
from .mcu.router import router as mcu_router


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Evidence-driven Embedded MCU Intelligence Engine API (Phase 04)",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(mcu_router)

    @app.get("/api/v1/health", tags=["Health"])
    def health_check() -> dict[str, object]:
        profiles = list_all_profiles()
        return {
            "status": "ok",
            "service": settings.app_name,
            "version": settings.app_version,
            "mode": settings.vite_app_mode,
            "catalog_devices_loaded": len(profiles),
            "ai_extraction_configured": settings.has_gemini_key,
        }

    return app


app = create_app()
