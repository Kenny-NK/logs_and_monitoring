from fastapi import APIRouter

from app.services.k8s import list_namespaces

router = APIRouter()


@router.get("")
async def get_namespaces() -> list[dict]:
    return await list_namespaces()

