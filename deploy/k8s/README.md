# K8S (черновик)

Рекомендуемый production путь (open-source Helm чарты):

- `kube-prometheus-stack` (Prometheus + Grafana)
- `loki` + `promtail` (или `grafana-agent`)

Этот репозиторий содержит локальный `docker-compose` и код модуля.

## Backend

- `deploy/k8s/backend.yaml` — Deployment + Service
- `deploy/k8s/secret.example.yaml` — пример Secret (не применять в проде как есть)

## Логи NiFi/PostgreSQL

В Kubernetes проще всего собирать логи NiFi/PostgreSQL через stdout контейнеров (или файлы, если так настроено) и забирать их Promtail → Loki. Тогда UI использует Loki queries по labels `namespace`, `pod`, `container`, `app`.
