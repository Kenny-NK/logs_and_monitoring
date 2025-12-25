import { Paper } from "@mui/material";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type Point = { t: string; v: number };

export default function TimeseriesCard({
  title,
  value,
  data
}: {
  title: string;
  value: string;
  data: Point[];
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        height: 205,
        borderRadius: 4,
        border: "1px solid #e6e8ec",
        p: 2,
        minWidth: 0,
        overflow: "hidden"
      }}
    >
      <div style={{ opacity: 0.75, fontSize: 13 }}>{title}</div>
      <div style={{ fontSize: 36, fontWeight: 900, marginTop: 6, letterSpacing: -0.5 }}>
        {value}
      </div>
      <div style={{ height: 80, marginTop: 10 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <XAxis dataKey="t" hide />
            <YAxis hide />
            <Tooltip />
            <Area type="monotone" dataKey="v" stroke="#2563eb" fill="#2563eb22" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Paper>
  );
}
