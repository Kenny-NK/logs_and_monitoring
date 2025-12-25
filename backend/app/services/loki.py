from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.services.http import client


def _default_ns_range() -> tuple[int, int]:
    end = datetime.now(tz=timezone.utc)
    start = end - timedelta(minutes=30)
    return int(start.timestamp() * 1_000_000_000), int(end.timestamp() * 1_000_000_000)


async def query_range(
    query: str,
    start: int | None,
    end: int | None,
    limit: int,
    direction: str,
) -> dict:
    if start is None or end is None:
        start_ns, end_ns = _default_ns_range()
        start = start or start_ns
        end = end or end_ns

    async with client() as c:
        r = await c.get(
            f"{settings.loki_url.rstrip('/')}/loki/api/v1/query_range",
            params={
                "query": query,
                "start": start,
                "end": end,
                "limit": limit,
                "direction": direction,
            },
        )
        r.raise_for_status()
        return r.json()


async def labels(start: int | None = None, end: int | None = None) -> dict:
    async with client() as c:
        r = await c.get(
            f"{settings.loki_url.rstrip('/')}/loki/api/v1/labels",
            params={k: v for k, v in {"start": start, "end": end}.items() if v is not None},
        )
        r.raise_for_status()
        return r.json()


async def label_values(name: str, start: int | None = None, end: int | None = None) -> dict:
    async with client() as c:
        r = await c.get(
            f"{settings.loki_url.rstrip('/')}/loki/api/v1/label/{name}/values",
            params={k: v for k, v in {"start": start, "end": end}.items() if v is not None},
        )
        r.raise_for_status()
        return r.json()
