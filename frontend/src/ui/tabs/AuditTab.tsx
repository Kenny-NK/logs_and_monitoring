import { Button, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { apiGet, apiPost } from "../../api/client";
import type { AuditEvent } from "../../api/types";

export default function AuditTab({ namespace }: { namespace: string }) {
  const [action, setAction] = useState("login");
  const [email, setEmail] = useState("user@example.com");

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["audit", namespace],
    queryFn: () =>
      apiGet<AuditEvent[]>(`/api/audit/events?namespace=${encodeURIComponent(namespace)}`),
    staleTime: 10_000
  });

  const create = useMutation({
    mutationFn: () =>
      apiPost<AuditEvent>("/api/audit/events", {
        namespace,
        action,
        user_email: email,
        message: `Demo action: ${action}`,
        meta: { source: "frontend-demo" }
      }),
    onSuccess: () => refetch()
  });

  const rows = useMemo(() => data ?? [], [data]);
  const visible = useMemo(() => rows.slice(0, 8), [rows]);

  return (
    <Stack spacing={2}>
      <Paper elevation={0} sx={{ border: "1px solid #e6e8ec", borderRadius: 4, p: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField size="small" label="User email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <TextField size="small" label="Action" value={action} onChange={(e) => setAction(e.target.value)} />
          <Button variant="contained" onClick={() => create.mutate()} disabled={create.isPending}>
            Добавить событие
          </Button>
          <Button variant="outlined" onClick={() => refetch()} disabled={isFetching}>
            Обновить
          </Button>
        </Stack>
        {create.error ? (
          <Typography color="error" sx={{ mt: 1 }}>
            Ошибка записи
          </Typography>
        ) : null}
      </Paper>

      <Paper elevation={0} sx={{ border: "1px solid #e6e8ec", borderRadius: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Время</TableCell>
              <TableCell>Пользователь</TableCell>
              <TableCell>Action</TableCell>
              <TableCell>Message</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{new Date(r.created_at).toLocaleString()}</TableCell>
                <TableCell>{r.user_email ?? "-"}</TableCell>
                <TableCell>{r.action}</TableCell>
                <TableCell>{r.message ?? ""}</TableCell>
              </TableRow>
            ))}
            {!visible.length ? (
              <TableRow>
                <TableCell colSpan={4}>Нет данных</TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        {rows.length > visible.length ? (
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", p: 1.5, pt: 0.5 }}>
            Показаны последние 8 событий (без скролла).
          </Typography>
        ) : null}
      </Paper>
    </Stack>
  );
}
