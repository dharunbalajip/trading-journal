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
import { DayOfWeekPnL, formatINR } from "@/lib/calculations";
import { CalendarDays } from "lucide-react";

interface DayOfWeekChartProps {
  data: DayOfWeekPnL[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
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

export function DayOfWeekChart({ data }: DayOfWeekChartProps) {
  const shortDay = data.map((d) => ({
    ...d,
    label: d.day.substring(0, 3),
  }));

  const bestDay = [...data].sort((a, b) => b.pnl - a.pnl)[0];
  const worstDay = [...data].sort((a, b) => a.pnl - b.pnl)[0];

  return (
    <Card className="border border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-semibold">
            Day of the Week Performance
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Total P&L grouped by weekday&nbsp;&bull;&nbsp;
            <span className="text-emerald-400">Best: {bestDay?.day}</span>
            &nbsp;/&nbsp;
            <span className="text-red-400">Worst: {worstDay?.day}</span>
          </p>
        </div>
        <CalendarDays className="h-5 w-5 text-blue-400" />
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="h-[240px] md:h-[320px] w-full min-w-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={shortDay}
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(217.2, 32.6%, 17.5%)"
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "hsl(215, 20.2%, 65.1%)", fontSize: 12 }}
                axisLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
              />
              <YAxis
                tick={{ fill: "hsl(215, 20.2%, 65.1%)", fontSize: 11 }}
                axisLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickLine={{ stroke: "hsl(217.2, 32.6%, 17.5%)" }}
                tickFormatter={(v) =>
                  Math.abs(v) >= 1000
                    ? `₹${(v / 1000).toFixed(0)}k`
                    : `₹${v}`
                }
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="hsl(215, 20.2%, 65.1%)" />
              <Bar dataKey="pnl" radius={[6, 6, 0, 0]} barSize={48}>
                {shortDay.map((entry, index) => (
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
