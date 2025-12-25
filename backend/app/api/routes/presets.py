from fastapi import APIRouter, Query

router = APIRouter()


@router.get("/log_queries")
async def get_log_query_presets(namespace: str | None = Query(default=None)) -> dict:
    ns = namespace or "default"
    return {
        "nifi": {
            "title": "NiFi logs (пример — по label service)",
            "query": '{service="nifi"}',
            "hint": "В Kubernetes используйте label selectors по pod/app/namespace.",
        },
        "postgres": {
            "title": "PostgreSQL logs (пример — по label service)",
            "query": '{service="postgres"}',
            "hint": "Если Postgres логирует в stdout контейнера — promtail увидит это.",
        },
        "namespace": {
            "title": "Namespace scoped (пример)",
            "query": f'{{namespace=\"{ns}\"}}',
            "hint": "Работает если promtail добавляет label namespace.",
        },
    }

