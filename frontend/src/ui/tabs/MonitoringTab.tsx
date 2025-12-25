import { Grid, Box } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useMemo } from "react";
import { apiGet } from "../../api/client";
import LargeChart from "../charts/LargeChart";
import TimeseriesCard, { type Point } from "../charts/TimeseriesCard";

type PromMatrix = { metric: Record<string, string>; values: [number, string][] };
type PromResponse = { data?: { result?: PromMatrix[] } };

function toSeries(resp: PromResponse | undefined, scale = 1): Point[] {
  const values = resp?.data?.result?.[0]?.values ?? [];
  return values.map(([ts, v]) => ({
    t: dayjs.unix(ts).format("HH:mm"),
    v: Number(v) * scale
  }));
}

function lastValue(points: Point[]): string {
  if (!points.length) return "—";
  const v = points[points.length - 1].v;
  if (v >= 10) return v.toFixed(1);
  if (v >= 1) return v.toFixed(2);
  return v.toFixed(3);
}

async function promQueryRange(query: string): Promise<PromResponse> {
  const end = Date.now() / 1000;
  const start = end - 30 * 60;
  return apiGet<PromResponse>(
    `/api/metrics/query_range?query=${encodeURIComponent(query)}&start=${start}&end=${end}&step=30s`
  );
}

export default function MonitoringTab({ namespace }: { namespace: string }) {
  const backendUpQ = useQuery({
    queryKey: ["prom", "up-backend", namespace],
    queryFn: () => promQueryRange(`max(up{job="backend"})`),
    refetchInterval: 10_000
  });

  const cadvisorUpQ = useQuery({
    queryKey: ["prom", "up-cadvisor", namespace],
    queryFn: () => promQueryRange(`max(up{job="cadvisor"})`),
    refetchInterval: 10_000
  });

  const requestsQ = useQuery({
    queryKey: ["prom", "req-rate", namespace],
    queryFn: () =>
      promQueryRange(
        `sum(rate(http_requests_total[1m])) or sum(rate(http_request_duration_seconds_count[1m]))`
      ),
    refetchInterval: 10_000
  });

  const cpuQ = useQuery({
    queryKey: ["prom", "cpu", namespace],
    queryFn: () =>
      promQueryRange(
        `sum(rate(container_cpu_usage_seconds_total{container!=""}[1m])) or sum(rate(process_cpu_seconds_total{job="backend"}[1m]))`
      ),
    refetchInterval: 10_000
  });

  const memQ = useQuery({
    queryKey: ["prom", "mem", namespace],
    queryFn: () =>
      promQueryRange(
        `sum(container_memory_working_set_bytes{container!=""}) / 1024 / 1024 / 1024 or sum(process_resident_memory_bytes{job="backend"}) / 1024 / 1024 / 1024`
      ),
    refetchInterval: 10_000
  });

  const requests = useMemo(() => toSeries(requestsQ.data), [requestsQ.data]);
  const cpu = useMemo(() => toSeries(cpuQ.data), [cpuQ.data]);
  const mem = useMemo(() => toSeries(memQ.data), [memQ.data]);
  const backendUp = useMemo(() => toSeries(backendUpQ.data), [backendUpQ.data]);
  const cadvisorUp = useMemo(() => toSeries(cadvisorUpQ.data), [cadvisorUpQ.data]);

  const large = useMemo(() => {
    const byT = new Map<string, { cpu?: number; mem?: number }>();
    for (const p of cpu) byT.set(p.t, { ...(byT.get(p.t) ?? {}), cpu: p.v });
    for (const p of mem) byT.set(p.t, { ...(byT.get(p.t) ?? {}), mem: p.v });
    return Array.from(byT.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([t, v]) => ({ t, cpu: v.cpu ?? 0, mem: v.mem ?? 0 }));
  }, [cpu, mem]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
      <Grid container spacing={2} sx={{ minWidth: 0 }}>
        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <TimeseriesCard title="Requests/s (backend)" value={lastValue(requests)} data={requests} />
        </Grid>
        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <TimeseriesCard title="CPU cores (all containers)" value={lastValue(cpu)} data={cpu} />
        </Grid>
        <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
          <TimeseriesCard title="Memory GiB (all containers)" value={lastValue(mem)} data={mem} />
        </Grid>
      </Grid>

      <Box sx={{ minWidth: 0 }}>
        <LargeChart data={large} />
      </Box>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, opacity: 0.7 }}>
          Prometheus scrape status: backend={lastValue(backendUp)} cadvisor={lastValue(cadvisorUp)}
        </span>
      </div>

      {(requestsQ.error || cpuQ.error || memQ.error || backendUpQ.error || cadvisorUpQ.error) && (
        <div style={{ color: "#b91c1c" }}>
          Ошибка чтения метрик (Prometheus). Для диагностики: `GET /api/metrics/label/__name__/values`.
        </div>
      )}
    </Box>
  );
}
