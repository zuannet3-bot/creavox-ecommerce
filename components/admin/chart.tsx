"use client";
import {
  BarChart,
  Bar,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { money } from "@/lib/format";
export function Chart({ data }: { data: { period: string; value: number }[] }) {
  return (
    <div className="h-60 min-w-0">
      <ResponsiveContainer minWidth={1} minHeight={1}>
        <BarChart data={data}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="period" fontSize={11} />
          <YAxis
            fontSize={11}
            width={62}
            tickFormatter={(n) =>
              Intl.NumberFormat("id-ID", { notation: "compact" }).format(n)
            }
          />
          <Tooltip formatter={(v) => money(Number(v))} />
          <Bar
            dataKey="value"
            isAnimationActive={false}
            name="Pendapatan"
            maxBarSize={65}
            fill="#2563eb"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
