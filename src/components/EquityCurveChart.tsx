"use client";

import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EquityCurvePoint, formatINR } from "@/lib/calculations";
import { TrendingUp } from "lucide-react";

interface EquityCurveChartProps {
  data: EquityCurvePoint[];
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

export function EquityCurveChart({ data }: EquityCurveChartProps) {
  const lastPoint = data[data.length - 1];
  const isPositive = lastPoint && lastPoint.cumulativePnL >= 0;

  return (
    <Card className="border border-border">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-semibold">Equity Curve</CardTitle>
          <p className="text-sm text-muted-foreground">
            Cumulative P&L over time
          </p>
        </div>
        <TrendingUp
          className={`h-5 w-5 ${
            isPositive ? "text-emerald-400" : "text-red-400"
          }`}
        />
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="h-[250px] md:h-[350px] w-full min-w-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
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
              <ReferenceLine y={0} stroke="hsl(215, 20.2%, 65.1%)" strokeDasharray="3 3" />
              <Line
                type="monotone"
                dataKey="cumulativePnL"
                stroke={isPositive ? "#34d399" : "#f87171"}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: isPositive ? "#34d399" : "#f87171" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        </div>
      </CardContent>
    </Card>
  );
}
