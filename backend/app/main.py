from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from prometheus_fastapi_instrumentator import Instrumentator

from app.api.router import api_router
from app.core.config import settings
from app.core.db import init_db
from app.core.logging import configure_logging
import structlog


def create_app() -> FastAPI:
    configure_logging(settings.log_level)
    logger = structlog.get_logger("app")
    application = FastAPI(title=settings.app_name)

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(api_router, prefix="/api")
    Instrumentator().instrument(application).expose(application, include_in_schema=False)

    @application.get("/healthz", include_in_schema=False)
    async def healthz() -> dict:
        return {"status": "ok"}

    @application.on_event("startup")
    async def _startup() -> None:
        await init_db()
        logger.info("startup", app=settings.app_name)

    return application


app = create_app()
