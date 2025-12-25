# Observability: flow и источники данных

## Потоки данных

- **Метрики**: приложения/инфра → Prometheus → UI (через backend proxy или Grafana)
- **Логи**: pods/контейнеры/файлы → Promtail → Loki → UI (через backend proxy или Grafana)
- **Действия пользователей (audit)**: приложения → backend `/api/audit/events` → PostgreSQL → UI

## NiFi

На практике удобнее не “читать логи из NiFi” отдельным каналом, а собирать stdout/файлы NiFi через Promtail, чтобы:

- иметь единый поиск/фильтрацию (Loki labels)
- легко строить дашборды/алерты

Если нужны события (bulletins/provenance), можно добавлять отдельный ingestion в audit (или отдельную таблицу) через NiFi REST API — это следующий шаг, когда будет понятен формат данных.

## PostgreSQL

PostgreSQL логи обычно:

- stdout контейнера (K8S/Compose) → Promtail → Loki
- либо файлы на PV → Promtail file scrape

Ошибки/slow query можно параллельно метриками отдавать через `postgres_exporter` в Prometheus (open-source).

## Аудит действий пользователя

Рекомендация: писать аудит в одном месте (PostgreSQL) и (опционально) логировать то же событие в stdout приложения (чтобы оно попало в Loki).

Минимальный контракт события: пользователь, action, namespace/resource, timestamp, meta(JSON).

