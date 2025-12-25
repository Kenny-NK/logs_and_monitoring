import AddIcon from "@mui/icons-material/Add";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { apiGet } from "../api/client";
import type { Namespace } from "../api/types";

export default function NamespaceSidebar({
  selected,
  onSelect
}: {
  selected: string;
  onSelect: (name: string) => void;
}) {
  const [q, setQ] = useState("");
  const { data } = useQuery({
    queryKey: ["namespaces"],
    queryFn: () => apiGet<Namespace[]>("/api/namespaces"),
    staleTime: 30_000
  });

  const items = useMemo(() => {
    const list = data ?? [];
    const qq = q.trim().toLowerCase();
    const filtered = list.filter((n) => !qq || n.name.toLowerCase().includes(qq));
    return filtered.slice(0, 10);
  }, [data, q]);

  return (
    <Stack spacing={2} sx={{ height: "100%" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography fontWeight={800}>Пространства имен</Typography>
        <IconButton size="small" aria-label="add" disabled>
          <AddIcon fontSize="small" />
        </IconButton>
      </Stack>

      <TextField
        size="small"
        placeholder="Поиск по неймспейсам"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          )
        }}
      />

      <Box sx={{ flex: 1, overflow: "hidden" }}>
        <List dense disablePadding>
          {items.map((ns) => (
            <ListItemButton
              key={ns.name}
              selected={ns.name === selected}
              onClick={() => onSelect(ns.name)}
              sx={{
                mb: 1,
                borderRadius: 4,
                border: "1px solid #e6e8ec",
                "&.Mui-selected": { borderColor: "#00bfa6" }
              }}
            >
              <ListItemText
                primary={
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography fontWeight={700} fontSize={14}>
                      {ns.name}
                    </Typography>
                    <MoreVertIcon fontSize="small" color="disabled" />
                  </Stack>
                }
                secondary={
                  <Typography variant="caption" color="text.secondary">
                    {ns.created_at ? `Создан: ${new Date(ns.created_at).toLocaleString()}` : ""}
                  </Typography>
                }
              />
            </ListItemButton>
          ))}
        </List>
      </Box>
    </Stack>
  );
}
