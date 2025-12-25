import { Paper } from "@mui/material";
import { Area, AreaChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Point = { t: string; cpu: number; mem: number };

export default function LargeChart({ data }: { data: Point[] }) {
  return (
    <Paper
      elevation={0}
      sx={{
        height: 300,
        borderRadius: 4,
        border: "1px solid #e6e8ec",
        p: 2,
        minWidth: 0
      }}
    >
      <div style={{ fontWeight: 900, opacity: 0.85, marginBottom: 8 }}>Memory / CPU</div>
      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <XAxis dataKey="t" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="mem" stroke="#2563eb" fill="#2563eb22" name="mem" />
            <Area type="monotone" dataKey="cpu" stroke="#ef4444" fill="#ef444422" name="cpu" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Paper>
  );
}
