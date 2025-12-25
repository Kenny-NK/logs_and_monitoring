from datetime import datetime

from pydantic import BaseModel, Field


class AuditEventCreate(BaseModel):
    user_id: str | None = None
    user_email: str | None = None
    namespace: str | None = None
    action: str = Field(min_length=1, max_length=128)
    resource: str | None = None
    message: str | None = None
    meta: dict | None = None


class AuditEventOut(BaseModel):
    id: int
    created_at: datetime
    user_id: str | None
    user_email: str | None
    namespace: str | None
    action: str
    resource: str | None
    message: str | None
    meta: dict | None

    model_config = {"from_attributes": True}

