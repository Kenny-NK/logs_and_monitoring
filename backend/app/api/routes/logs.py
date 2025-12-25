import asyncio
from urllib.parse import quote

import websockets
import httpx
from fastapi import APIRouter, HTTPException, Query, WebSocket, WebSocketDisconnect

from app.services.loki import query_range
from app.core.config import settings
from app.services import loki as loki_service

router = APIRouter()


@router.get("/query_range")
async def logs_query_range(
    query: str = Query(..., min_length=1),
    start: int | None = None,
    end: int | None = None,
    limit: int = 200,
    direction: str = "BACKWARD",
) -> dict:
    try:
        return await query_range(
            query=query,
            start=start,
            end=end,
            limit=limit,
            direction=direction,
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text) from e


@router.get("/labels")
async def get_labels() -> dict:
    try:
        return await loki_service.labels()
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text) from e


@router.get("/label/{name}/values")
async def get_label_values(name: str) -> dict:
    try:
        return await loki_service.label_values(name)
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text) from e


@router.websocket("/tail")
async def logs_tail(websocket: WebSocket, query: str = Query(..., min_length=1)) -> None:
    await websocket.accept()

    base = settings.loki_url.rstrip("/")
    if base.startswith("https://"):
        base = base.replace("https://", "wss://", 1)
    elif base.startswith("http://"):
        base = base.replace("http://", "ws://", 1)

    loki_ws_url = f"{base}/loki/api/v1/tail?query={quote(query)}&limit=200"

    try:
        async with websockets.connect(loki_ws_url, ping_interval=None) as loki_ws:

            async def pump_loki_to_client() -> None:
                async for msg in loki_ws:
                    await websocket.send_text(msg)

            async def pump_client_to_loki() -> None:
                while True:
                    await websocket.receive_text()

            await asyncio.gather(pump_loki_to_client(), pump_client_to_loki())
    except WebSocketDisconnect:
        return
