import { Box, Button, Chip, FormControlLabel, Paper, Stack, Switch, TextField, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiGet } from "../../api/client";

type LokiResponse = {
  data?: { result?: Array<{ stream: Record<string, string>; values: [string, string][] }> };
};

type LokiTailMessage = {
  streams?: Array<{ stream: Record<string, string>; values: [string, string][] }>;
};

function wsBaseFromApiBase(apiBase: string): string {
  if (apiBase.startsWith("https://")) return apiBase.replace("https://", "wss://");
  if (apiBase.startsWith("http://")) return apiBase.replace("http://", "ws://");
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${window.location.host}`;
}

function formatNs(ns: string): string {
  const num = Number(ns);
  if (!Number.isFinite(num)) return ns;
  const ms = Math.floor(num / 1_000_000);
  return new Date(ms).toISOString();
}

function flatten(resp: LokiResponse | undefined): string[] {
  const result = resp?.data?.result ?? [];
  const lines = result.flatMap((r) => r.values.map((v) => `${formatNs(v[0])} ${v[1]}`));
  return lines;
}

function splitLine(line: string): { ts?: string; msg: string } {
  const m = line.match(/^(\d{4}-\d{2}-\d{2}T[^ ]+)\s+(.*)$/);
  if (!m) return { msg: line };
  return { ts: m[1], msg: m[2] };
}

function titleize(raw: string): string {
  const cleaned = raw.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return raw;
  return cleaned
    .split(/\s+/g)
    .map((w) => w.slice(0, 1).toUpperCase() + w.slice(1))
    .join(" ");
}

function prettyLabel(kind: "service" | "project" | "container", value: string): string {
  if (kind === "service") {
    const lower = value.toLowerCase();
    const map: Record<string, string> = {
      loki: "Loki",
      promtail: "Promtail",
      prometheus: "Prometheus",
      grafana: "Grafana",
      backend: "Backend",
      frontend: "Frontend",
      postgres: "PostgreSQL",
      cadvisor: "cAdvisor"
    };
    return map[lower] ?? titleize(value);
  }
  if (kind === "project") return `Project: ${value}`;
  return `Container: ${value}`;
}

export default function LogsTab({ namespace }: { namespace: string }) {
  const apiBase = import.meta.env.VITE_API_BASE || "";
  const [query, setQuery] = useState<string>("{project=\"logs_and_monitoring\"} |= \"\"");
  const [lines, setLines] = useState<string[]>([]);
  const [realtime, setRealtime] = useState<boolean>(true);
  const listRef = useRef<HTMLDivElement | null>(null);
  const stickToBottomRef = useRef(true);

  const { data: presets } = useQuery({
    queryKey: ["log-presets", namespace],
    queryFn: () =>
      apiGet<Record<string, { title: string; query: string }>>(
        `/api/presets/log_queries?namespace=${encodeURIComponent(namespace)}`
      ),
    staleTime: 60_000
  });

  const labelProject = useQuery({
    queryKey: ["loki-label", "project"],
    queryFn: () => apiGet<{ data?: string[] }>("/api/logs/label/project/values"),
    staleTime: 60_000
  });

  const labelService = useQuery({
    queryKey: ["loki-label", "service"],
    queryFn: () => apiGet<{ data?: string[] }>("/api/logs/label/service/values"),
    staleTime: 60_000
  });

  const labelContainer = useQuery({
    queryKey: ["loki-label", "container"],
    queryFn: () => apiGet<{ data?: string[] }>("/api/logs/label/container/values"),
    staleTime: 60_000,
    retry: false
  });

  const presetChips = useMemo(() => {
    if (!presets) return [];
    return Object.entries(presets).map(([key, p]) => ({ key, title: p.title, query: p.query }));
  }, [presets]);

  const history = useQuery({
    queryKey: ["loki-history", namespace, query],
    queryFn: () =>
      apiGet<LokiResponse>(
        `/api/logs/query_range?query=${encodeURIComponent(query)}&limit=200&direction=BACKWARD`
      ),
    refetchInterval: realtime ? 0 : 5_000
  });

  useEffect(() => {
    // When switching query, refresh history and reset buffer.
    setLines([]);
    history.refetch().then((r) => setLines(flatten(r.data as LokiResponse | undefined).slice(-1000)));
    // Intentionally omit history from deps to avoid loops.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => {
    const next = flatten(history.data);
    if (!next.length) return;
    setLines((prev) => {
      // prepend history (BACKWARD) at beginning only if empty
      if (!prev.length) return next.slice(-1000);
      return prev;
    });
  }, [history.data]);

  useEffect(() => {
    if (!realtime) return;

    const wsUrl = `${wsBaseFromApiBase(apiBase)}/api/logs/tail?query=${encodeURIComponent(query)}`;
    const ws = new WebSocket(wsUrl);

    ws.onmessage = (ev) => {
      try {
        const payload = JSON.parse(String(ev.data)) as LokiTailMessage;
        const incoming =
          payload.streams?.flatMap((s) => s.values.map((v) => `${formatNs(v[0])} ${v[1]}`)) ?? [];
        if (!incoming.length) return;
        setLines((prev) => {
          const next = prev.concat(incoming);
          return next.slice(Math.max(0, next.length - 2000));
        });
      } catch {
        // ignore
      }
    };

    ws.onerror = () => {
      setRealtime(false);
    };

    ws.onclose = () => {
    };

    return () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
    };
  }, [apiBase, query, realtime]);

  const debugInfo = useMemo(() => {
    const projects = labelProject.data?.data ?? [];
    const services = labelService.data?.data ?? [];
    const containers = labelContainer.data?.data ?? [];
    return { projects, services, containers };
  }, [labelContainer.data, labelProject.data, labelService.data]);

  const allLogsQuery = useMemo(() => {
    if ((debugInfo.services ?? []).length) return `{service=~".+"} |= ""`;
    if ((debugInfo.projects ?? []).length) return `{project=~".+"} |= ""`;
    if ((debugInfo.containers ?? []).length) return `{container=~".+"} |= ""`;
    return `{job=~".+"} |= ""`;
  }, [debugInfo.containers, debugInfo.projects, debugInfo.services]);

  const maxVisible = 300;
  const visibleLines = useMemo(() => lines.slice(-maxVisible), [lines]);

  useEffect(() => {
    if (!stickToBottomRef.current) return;
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [visibleLines]);

  return (
    <Stack spacing={2}>
      <Stack
        direction="row"
        sx={{
          flexWrap: "wrap",
          justifyContent: "flex-start",
          alignItems: "center",
          gap: 1
        }}
      >
        {presetChips.map((p) => (
          <Chip key={p.key} label={p.title} size="small" variant="outlined" onClick={() => setQuery(p.query)} />
        ))}
        <Chip
          label="All logs"
          size="small"
          variant="outlined"
          onClick={() => setQuery(allLogsQuery)}
        />
        {debugInfo.projects.slice(0, 6).map((p) => (
          <Chip
            key={`p:${p}`}
            label={prettyLabel("project", p)}
            size="small"
            variant="outlined"
            onClick={() => setQuery(`{project=\"${p}\"} |= \"\"`)}
          />
        ))}
        {debugInfo.services.slice(0, 6).map((s) => (
          <Chip
            key={`s:${s}`}
            label={prettyLabel("service", s)}
            size="small"
            variant="outlined"
            onClick={() => setQuery(`{service=\"${s}\"} |= \"\"`)}
          />
        ))}
        {debugInfo.containers.slice(0, 4).map((c) => (
          <Chip
            key={`c:${c}`}
            label={prettyLabel("container", c)}
            size="small"
            variant="outlined"
            onClick={() => setQuery(`{container=\"${c}\"} |= \"\"`)}
          />
        ))}
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          fullWidth
          size="small"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          label="LogQL"
        />
        <Button
          variant="contained"
          onClick={async () => {
            const r = await history.refetch();
            const next = flatten(r.data as LokiResponse | undefined);
            setLines(next.slice(-1000));
          }}
        >
          Refresh
        </Button>
        <Button variant="outlined" onClick={() => setLines([])}>
          Clear
        </Button>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center">
        <FormControlLabel
          control={<Switch checked={realtime} onChange={(_, v) => setRealtime(v)} />}
          label="Realtime"
        />
      </Stack>

      {history.isError ? (
        <Typography color="error">
          Loki не отвечает/пусто. Для диагностики открой `GET /api/logs/labels` и `GET /api/logs/label/project/values`.
        </Typography>
      ) : null}

      <Paper elevation={0} sx={{ borderRadius: 4, border: "1px solid #e6e8ec", bgcolor: "white", p: 2 }}>
        <Box
          ref={listRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
            stickToBottomRef.current = atBottom;
          }}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            maxHeight: 420,
            overflowY: "auto"
          }}
        >
          {(visibleLines.length ? visibleLines : ["Нет данных (проверь labels/values и query)."]).map((line, idx) => {
            const { ts, msg } = splitLine(line);
            return (
              <Box
                key={`${idx}-${ts ?? ""}`}
                sx={{
                  px: 1,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor: idx % 2 ? "rgba(15, 23, 42, 0.03)" : "transparent",
                  fontFamily:
                    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
                  fontSize: 12,
                  lineHeight: 1.5
                }}
              >
                {ts ? (
                  <span style={{ color: "#2563eb", fontWeight: 700, marginRight: 8 }}>{ts}</span>
                ) : null}
                <span
                  style={{
                    color: "#0f172a",
                    display: "-webkit-box",
                    WebkitLineClamp: 1,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden"
                  }}
                >
                  {msg}
                </span>
              </Box>
            );
          })}
          {lines.length > maxVisible ? (
            <Typography variant="caption" color="text.secondary">
              Показаны последние {maxVisible} строк. Для поиска — уточни query.
            </Typography>
          ) : null}
        </Box>
      </Paper>
    </Stack>
  );
}
