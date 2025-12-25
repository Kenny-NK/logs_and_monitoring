from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.services.http import client


def _default_range() -> tuple[float, float]:
    end = datetime.now(tz=timezone.utc)
    start = end - timedelta(minutes=30)
    return start.timestamp(), end.timestamp()


async def query_range(query: str, start: float | None, end: float | None, step: str) -> dict:
    if start is None or end is None:
        start_ts, end_ts = _default_range()
        start = start or start_ts
        end = end or end_ts

    async with client() as c:
        r = await c.get(
            f"{settings.prometheus_url.rstrip('/')}/api/v1/query_range",
            params={"query": query, "start": start, "end": end, "step": step},
        )
        r.raise_for_status()
        return r.json()


async def label_values(label: str) -> dict:
    async with client() as c:
        r = await c.get(f"{settings.prometheus_url.rstrip('/')}/api/v1/label/{label}/values")
        r.raise_for_status()
        return r.json()
