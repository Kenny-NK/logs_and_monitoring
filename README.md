# Logs & Monitoring module

Модуль мониторинга/логирования и аудита действий пользователей для стека: **React + FastAPI + Docker/K8S**.

Состав: **Loki + Promtail + Prometheus** (плюс **Grafana** для дашбордов).

## Что уже сделано

- UI-страница “Мониторинг системы” (макет → рабочий скелет): namespaces слева + вкладки справа
- FastAPI API:
  - прокси в Prometheus `/api/metrics/query_range`
  - прокси в Loki `/api/logs/query_range`
  - realtime tail логов (WebSocket) `/api/logs/tail?query=...`
  - аудит действий пользователей в PostgreSQL `/api/audit/events` (GET/POST)
  - список namespaces `/api/namespaces` (K8S in-cluster + fallback)
- Локальный `docker-compose.yml` со стеком: Postgres + Loki + Promtail + Prometheus + Grafana + cAdvisor + backend + frontend

## Рекомендуемые open-source библиотеки

- Backend: `fastapi`, `httpx`, `sqlalchemy`, `psycopg`, `alembic`, `prometheus-fastapi-instrumentator`, `structlog`, `kubernetes`
- Frontend: `@mui/material`, `@tanstack/react-query`, `recharts`

## Запуск (когда доступен Docker Engine)

```bash
docker compose up --build
```

- UI: `http://localhost:5173`
- API: `http://localhost:8000/docs`
- Grafana: `http://localhost:3000` (admin/admin)

## Realtime

- Вкладка “Логирование” использует Loki tail через WebSocket: `ws://localhost:8000/api/logs/tail?query=...`
- Вкладка “Мониторинг” обновляет графики polling-ом Prometheus (каждые ~10с)

## Диагностика “нет данных”

- Prometheus: `GET http://localhost:8000/api/metrics/label/__name__/values` (посмотреть, какие метрики реально есть)
- Loki: `GET http://localhost:8000/api/logs/labels` и `GET http://localhost:8000/api/logs/label/project/values` (посмотреть labels)
