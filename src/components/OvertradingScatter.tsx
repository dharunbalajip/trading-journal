"use client";

import React from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OvertradingPoint, formatINR } from "@/lib/calculations";
import { Brain } from "lucide-react";

interface OvertradingScatterProps {
  data: OvertradingPoint[];
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload as OvertradingPoint | undefined;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-xl text-sm">
      <p className="font-semibold text-foreground mb-2">{point.date}</p>
      <p className="text-muted-foreground">
        Trades: <span className="text-foreground font-medium">{point.tradeCount}</span>
      </p>
      <p className={point.dailyPnL >= 0 ? "text-emerald-400" : "text-red-400"}>
        P&L: {formatINR(point.dailyPnL)}
      </p>
    </div>
  );
}

export function OvertradingScatter({ data }: OvertradingScatterProps) {
  if (data.length === 0) return null;

  const maxTrades = Math.max(...data.map((d) => d.tradeCount));

  return (
    <Card className="border border-border bg-card">
      <CardHeader className="flex flex-row items-center gap-2 pb-2">
        <Brain className="h-5 w-5 text-amber-400" />
        <div>
          <CardTitle className="text-base font-semibold">
            The Overtrading Matrix: Volume vs. Profitability
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Each dot is one trading day — see if more trades per day help or hurt your P&L
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="min-w-[500px]">
        <div className="h-[260px] md:h-[380px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 30, left: 10, bottom: 10 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(var(--border))"
            />
            <XAxis
              type="number"
              dataKey="tradeCount"
              name="Trades"
              domain={[0, maxTrades + 2]}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: "hsl(var(--border))" }}
              label={{
                value: "Number of Trades",
                position: "insideBottom",
                offset: -5,
                fill: "hsl(var(--muted-foreground))",
                fontSize: 12,
              }}
            />
            <YAxis
              type="number"
              dataKey="dailyPnL"
              name="Daily P&L"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v: number) =>
                v >= 1000 || v <= -1000
                  ? `₹${(v / 1000).toFixed(0)}k`
                  : `₹${v}`
              }
              label={{
                value: "Daily P&L",
                angle: -90,
                position: "insideLeft",
                fill: "hsl(var(--muted-foreground))",
                fontSize: 12,
              }}
            />
            <ReferenceLine
              y={0}
              stroke="#fbbf24"
              strokeWidth={2}
              strokeDasharray="6 3"
              label={{
                value: "Break-even",
                position: "right",
                fill: "#fbbf24",
                fontSize: 11,
              }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Scatter name="Trading Days" data={data} fill="#60a5fa">
              {data.map((entry, index) => (
                <Cell
                  key={`dot-${index}`}
                  fill={entry.dailyPnL >= 0 ? "#34d399" : "#f87171"}
                  fillOpacity={0.85}
                  stroke={entry.dailyPnL >= 0 ? "#059669" : "#dc2626"}
                  strokeWidth={1}
                  r={6}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
        </div>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
