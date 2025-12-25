from fastapi import APIRouter

from app.api.routes import audit, logs, metrics, namespaces, presets

api_router = APIRouter()
api_router.include_router(namespaces.router, prefix="/namespaces", tags=["namespaces"])
api_router.include_router(metrics.router, prefix="/metrics", tags=["metrics"])
api_router.include_router(logs.router, prefix="/logs", tags=["logs"])
api_router.include_router(audit.router, prefix="/audit", tags=["audit"])
api_router.include_router(presets.router, prefix="/presets", tags=["presets"])

