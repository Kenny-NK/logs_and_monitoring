from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_session
from app.schemas.audit import AuditEventCreate, AuditEventOut
from app.services.audit import create_event, list_events

router = APIRouter()


@router.post("/events", response_model=AuditEventOut)
async def post_event(
    payload: AuditEventCreate,
    session: AsyncSession = Depends(get_session),
) -> AuditEventOut:
    event = await create_event(session=session, payload=payload)
    return AuditEventOut.model_validate(event)


@router.get("/events", response_model=list[AuditEventOut])
async def get_events(
    namespace: str | None = None,
    user_email: str | None = None,
    action: str | None = None,
    since: datetime | None = Query(default=None),
    until: datetime | None = Query(default=None),
    limit: int = Query(default=200, ge=1, le=2000),
    session: AsyncSession = Depends(get_session),
) -> list[AuditEventOut]:
    events = await list_events(
        session=session,
        namespace=namespace,
        user_email=user_email,
        action=action,
        since=since,
        until=until,
        limit=limit,
    )
    return [AuditEventOut.model_validate(event) for event in events]

