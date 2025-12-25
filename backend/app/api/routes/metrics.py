import httpx
from fastapi import APIRouter, HTTPException, Query

from app.services.prometheus import label_values, query_range

router = APIRouter()


@router.get("/query_range")
async def metrics_query_range(
    query: str = Query(..., min_length=1),
    start: float | None = None,
    end: float | None = None,
    step: str = "30s",
) -> dict:
    try:
        return await query_range(query=query, start=start, end=end, step=step)
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text) from e


@router.get("/label/{name}/values")
async def metrics_label_values(name: str) -> dict:
    try:
        return await label_values(name)
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text) from e
