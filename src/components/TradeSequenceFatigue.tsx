"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SequenceFatiguePoint, formatINR } from "@/lib/calculations";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from "recharts";
import { BrainCog } from "lucide-react";

interface TradeSequenceFatigueProps {
  data: SequenceFatiguePoint[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload || payload.length === 0) return null;

  const pnl = payload.find((p: any) => p.dataKey === "totalPnL");
  const wr = payload.find((p: any) => p.dataKey === "winRate");
  const item: SequenceFatiguePoint | undefined = payload[0]?.payload;

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-xl text-sm">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      <div className="space-y-1">
        {pnl && (
          <div className="flex items-center justify-between gap-6">
            <span className="text-muted-foreground">Net P&L</span>
            <span
              className={`font-semibold ${
                pnl.value >= 0 ? "text-emerald-400" : "text-red-400"
              }`}
            >
              {formatINR(pnl.value)}
            </span>
          </div>
        )}
        {wr && (
          <div className="flex items-center justify-between gap-6">
            <span className="text-muted-foreground">Win Rate</span>
            <span className="font-semibold text-amber-400">
              {wr.value.toFixed(1)}%
            </span>
          </div>
        )}
        {item && (
          <div className="flex items-center justify-between gap-6">
            <span className="text-muted-foreground">Trades</span>
            <span className="font-semibold text-foreground">
              {item.totalTrades} ({item.wins}W / {item.totalTrades - item.wins}L)
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function TradeSequenceFatigue({ data }: TradeSequenceFatigueProps) {
  if (data.length === 0) return null;

  // Find the worst-performing sequence
  const worst = data.reduce((min, d) =>
    d.totalPnL < min.totalPnL ? d : min
  );
  const best = data.reduce((max, d) =>
    d.totalPnL > max.totalPnL ? d : max
  );

  return (
    <Card className="border bg-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <BrainCog className="h-4 w-4 text-purple-400" />
            Decision Fatigue: Profitability by Trade Sequence
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            How your edge degrades with each successive trade taken in a single
            day
          </p>
        </div>
      </CardHeader>

      <CardContent>
        {/* Insight strip */}
        <div className="mb-4 flex flex-wrap gap-4">
          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs">
            <span className="text-muted-foreground">Strongest Slot: </span>
            <span className="font-semibold text-emerald-400">
              {best.label}
            </span>
            <span className="text-muted-foreground"> — </span>
            <span className="text-emerald-400 font-medium">
              {formatINR(best.totalPnL)}
            </span>
          </div>
          {worst.totalPnL < 0 && (
            <div className="rounded-md border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Worst Slot: </span>
              <span className="font-semibold text-red-400">{worst.label}</span>
              <span className="text-muted-foreground"> — </span>
              <span className="text-red-400 font-medium">
                {formatINR(worst.totalPnL)}
              </span>
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="h-[250px] md:h-[340px] w-full min-w-[500px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                opacity={0.4}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
              />
              {/* Left Y-Axis: P&L */}
              <YAxis
                yAxisId="pnl"
                orientation="left"
                tickFormatter={(v: number) => formatINR(v)}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={85}
              />
              {/* Right Y-Axis: Win Rate % */}
              <YAxis
                yAxisId="wr"
                orientation="right"
                domain={[0, 100]}
                tickFormatter={(v: number) => `${v}%`}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={50}
              />

              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                height={30}
                wrapperStyle={{ fontSize: 12 }}
              />

              {/* Bars: P&L — green if positive, red if negative */}
              <Bar
                yAxisId="pnl"
                dataKey="totalPnL"
                name="Net P&L"
                radius={[4, 4, 0, 0]}
                barSize={48}
              >
                {data.map((entry, i) => (
                  <Cell
                    key={`bar-${i}`}
                    fill={
                      entry.totalPnL >= 0
                        ? "hsl(152, 69%, 45%)"
                        : "hsl(0, 72%, 51%)"
                    }
                    fillOpacity={0.85}
                  />
                ))}
              </Bar>

              {/* Line: Win Rate overlay */}
              <Line
                yAxisId="wr"
                dataKey="winRate"
                name="Win Rate %"
                type="monotone"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{
                  r: 5,
                  fill: "#f59e0b",
                  stroke: "#78350f",
                  strokeWidth: 1.5,
                }}
                activeDot={{ r: 7, strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        </div>

        {/* Concluding note */}
        <div className="mt-4 rounded-lg border border-purple-500/20 bg-purple-500/5 px-4 py-3">
          <p className="text-xs text-purple-300/90 leading-relaxed">
            <span className="font-semibold">Behavioral Note:</span> If the bars
            turn red or the win-rate line drops sharply beyond the 3rd or 4th
            trade, you're likely over-trading — your decision quality
            deteriorates with each execution. Set a hard daily trade cap at the
            last profitable slot.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
