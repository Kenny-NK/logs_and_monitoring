from datetime import datetime

from sqlalchemy import Select, desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditEvent
from app.schemas.audit import AuditEventCreate
import structlog

logger = structlog.get_logger(__name__)


async def create_event(session: AsyncSession, payload: AuditEventCreate) -> AuditEvent:
    event = AuditEvent(**payload.model_dump())
    session.add(event)
    await session.commit()
    await session.refresh(event)
    logger.info(
        "audit_event",
        audit_id=event.id,
        user_id=event.user_id,
        user_email=event.user_email,
        namespace=event.namespace,
        action=event.action,
        resource=event.resource,
    )
    return event


async def list_events(
    session: AsyncSession,
    namespace: str | None,
    user_email: str | None,
    action: str | None,
    since: datetime | None,
    until: datetime | None,
    limit: int,
) -> list[AuditEvent]:
    stmt: Select[tuple[AuditEvent]] = select(AuditEvent)

    if namespace:
        stmt = stmt.where(AuditEvent.namespace == namespace)
    if user_email:
        stmt = stmt.where(AuditEvent.user_email == user_email)
    if action:
        stmt = stmt.where(AuditEvent.action == action)
    if since:
        stmt = stmt.where(AuditEvent.created_at >= since)
    if until:
        stmt = stmt.where(AuditEvent.created_at <= until)

    stmt = stmt.order_by(desc(AuditEvent.created_at)).limit(limit)
    res = await session.execute(stmt)
    return list(res.scalars().all())
