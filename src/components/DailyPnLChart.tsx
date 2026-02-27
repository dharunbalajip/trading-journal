"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DailyPnL, formatINR } from "@/lib/calculations";
import { BarChart3 } from "lucide-react";

interface DailyPnLChartProps {
  data: DailyPnL[];
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border bg-card p-3 shadow-xl">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`text-sm font-bold ${
          payload[0].value >= 0 ? "text-emerald-400" : "text-red-400"
        }`}
      >
        {formatINR(payload[0].value)}
      </p>
    </div>
  );
}

export function DailyPnLChart({ data }: DailyPnLChartProps) {
  const winDays = data.filter((d) => d.pnl > 0).length;
  const lossDays = data.filter((d) => d.pnl < 0).length;

  return (
    <Card className="border border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-semibold">
            Win vs. Loss Days
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Daily net P&L •{" "}
            <span className="text-emerald-400">{winDays} green</span> /{" "}
            <span className="text-red-400">{lossDays} red</span> days
          </p>
        </div>
        <BarChart3 className="h-5 w-5 text-blue-400" />
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="h-[250px] md:h-[350px] w-full min-w-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(217.2, 32.6%, 17.5%)"
              />
              <XAxis
                dataKey="date"
                tick={{ fill: "hsl(215, 20.2%, 65.1%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                angle={-45}
                textAnchor="end"
                height={70}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "hsl(215, 20.2%, 65.1%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="hsl(215, 20.2%, 65.1%)" />
              <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.pnl >= 0 ? "#34d399" : "#f87171"}
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
