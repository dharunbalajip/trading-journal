"use client";

import React from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PositionSizeTier, formatINR } from "@/lib/calculations";
import { Layers } from "lucide-react";

interface PositionSizeChartProps {
  data: PositionSizeTier[];
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;

  const pnlEntry = payload.find((p: any) => p.dataKey === "netPnL");
  const wrEntry = payload.find((p: any) => p.dataKey === "winRate");
  const tradesEntry = payload.find((p: any) => p.dataKey === "totalTrades");

  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-xl text-sm">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {pnlEntry && (
        <p className={pnlEntry.value >= 0 ? "text-emerald-400" : "text-red-400"}>
          Net P&L: {formatINR(pnlEntry.value)}
        </p>
      )}
      {wrEntry && (
        <p className="text-blue-400">Win Rate: {wrEntry.value.toFixed(1)}%</p>
      )}
      {tradesEntry && (
        <p className="text-muted-foreground">Trades: {tradesEntry.value}</p>
      )}
    </div>
  );
}

export function PositionSizeChart({ data }: PositionSizeChartProps) {
  if (data.length === 0) return null;

  return (
    <Card className="border border-border bg-card">
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Layers className="h-5 w-5 text-violet-400" />
        <CardTitle className="text-base font-semibold">
          Position Size Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground mb-4">
          How your P&L and win rate change across different trade quantities
        </p>
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="min-w-[500px]">
        <div className="h-[250px] md:h-[340px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="label"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "hsl(var(--border))" }}
            />
            <YAxis
              yAxisId="pnl"
              orientation="left"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                v >= 1000 || v <= -1000
                  ? `₹${(v / 1000).toFixed(0)}k`
                  : `₹${v}`
              }
              label={{
                value: "Net P&L",
                angle: -90,
                position: "insideLeft",
                fill: "hsl(var(--muted-foreground))",
                fontSize: 11,
              }}
            />
            <YAxis
              yAxisId="wr"
              orientation="right"
              domain={[0, 100]}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) => `${v}%`}
              label={{
                value: "Win Rate",
                angle: 90,
                position: "insideRight",
                fill: "hsl(var(--muted-foreground))",
                fontSize: 11,
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}
            />
            {/* Hidden series just to include trade count in tooltip */}
            <Bar
              yAxisId="pnl"
              dataKey="totalTrades"
              name="Trades"
              fill="transparent"
              legendType="none"
            />
            <Bar
              yAxisId="pnl"
              dataKey="netPnL"
              name="Net P&L"
              barSize={40}
              radius={[4, 4, 0, 0]}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.netPnL >= 0 ? "#34d399" : "#f87171"}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
            <Line
              yAxisId="wr"
              type="monotone"
              dataKey="winRate"
              name="Win Rate %"
              stroke="#60a5fa"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#60a5fa", stroke: "#1e3a5f", strokeWidth: 1 }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
        </div>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
