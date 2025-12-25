from kubernetes import client, config

from app.core.config import settings


async def list_namespaces() -> list[dict]:
    try:
        config.load_incluster_config()
        v1 = client.CoreV1Api()
        data = v1.list_namespace()
        items = []
        for ns in data.items:
            items.append(
                {
                    "name": ns.metadata.name,
                    "created_at": ns.metadata.creation_timestamp,
                    "labels": ns.metadata.labels or {},
                }
            )
        return sorted(items, key=lambda x: x["name"])
    except Exception:
        raw = (settings.namespaces or "default").split(",")
        return [{"name": n.strip(), "created_at": None, "labels": {}} for n in raw if n.strip()]

