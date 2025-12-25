import {
  Box,
  Chip,
  Divider,
  FormControl,
  MenuItem,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Select,
  Typography
} from "@mui/material";
import { useMemo, useState } from "react";
import NamespaceSidebar from "../ui/NamespaceSidebar";
import MonitoringTab from "../ui/tabs/MonitoringTab";
import LogsTab from "../ui/tabs/LogsTab";
import AuditTab from "../ui/tabs/AuditTab";

type MainTab = "monitoring" | "logging" | "audit" | "apps";

export default function MonitoringPage() {
  const [tab, setTab] = useState<MainTab>("monitoring");
  const [namespace, setNamespace] = useState<string>("default");
  const [filter1, setFilter1] = useState("last_30m");
  const [filter2, setFilter2] = useState("all");

  const title = useMemo(() => "Мониторинг системы", []);

  return (
    <Box sx={{ height: "100vh", p: 3, bgcolor: "background.default" }}>
      <Typography variant="h5" fontWeight={800} sx={{ mb: 2 }}>
        {title}
      </Typography>

      <Stack direction="row" spacing={2} sx={{ height: "calc(100% - 48px)" }}>
        <Paper
          elevation={0}
          sx={{
            width: 360,
            p: 2,
            borderRadius: 4,
            border: "1px solid #e6e8ec",
            bgcolor: "white"
          }}
        >
          <NamespaceSidebar selected={namespace} onSelect={setNamespace} />
        </Paper>

        <Paper
          elevation={0}
          sx={{
            flex: 1,
            p: 2,
            borderRadius: 4,
            border: "1px solid #e6e8ec",
            bgcolor: "white",
            overflow: "hidden"
          }}
        >
          <Stack spacing={1} sx={{ height: "100%" }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={800}>
                {namespace}
              </Typography>
              <Chip size="small" label="Namespace" variant="outlined" />
            </Stack>

            <Divider />

            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ gap: 2 }}>
              <ToggleButtonGroup
                exclusive
                value={tab}
                onChange={(_, v) => v && setTab(v)}
                sx={{
                  bgcolor: "#eef0f3",
                  p: "4px",
                  borderRadius: 999,
                  "& .MuiToggleButtonGroup-grouped": {
                    border: 0,
                    borderRadius: 999,
                    px: 2,
                    py: 0.75,
                    textTransform: "none",
                    fontWeight: 700,
                    color: "#475569"
                  },
                  "& .MuiToggleButton-root.Mui-selected": {
                    bgcolor: "#2b2e33",
                    color: "white"
                  }
                }}
              >
                <ToggleButton value="monitoring">Мониторинг</ToggleButton>
                <ToggleButton value="logging">Логирование</ToggleButton>
                <ToggleButton value="audit">Действия пользователей</ToggleButton>
                <ToggleButton value="apps" disabled>
                  Приложения
                </ToggleButton>
              </ToggleButtonGroup>

              <Stack direction="row" spacing={1}>
                <FormControl size="small">
                  <Select value={filter1} onChange={(e) => setFilter1(String(e.target.value))} displayEmpty>
                    <MenuItem value="last_15m">Last 15 minutes</MenuItem>
                    <MenuItem value="last_30m">Last 30 minutes</MenuItem>
                    <MenuItem value="last_1h">Last 1 hour</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small">
                  <Select value={filter2} onChange={(e) => setFilter2(String(e.target.value))} displayEmpty>
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="errors">Errors</MenuItem>
                    <MenuItem value="warnings">Warnings</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
            </Stack>

            <Box sx={{ flex: 1, overflow: "hidden", pt: 1 }}>
              {tab === "monitoring" && <MonitoringTab namespace={namespace} />}
              {tab === "logging" && <LogsTab namespace={namespace} />}
              {tab === "audit" && <AuditTab namespace={namespace} />}
            </Box>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
