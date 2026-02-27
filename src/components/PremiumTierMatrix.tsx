"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PremiumTier, formatINR } from "@/lib/calculations";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Gem } from "lucide-react";

interface PremiumTierMatrixProps {
  data: PremiumTier[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || payload.length === 0) return null;
  const tier: PremiumTier = payload[0]?.payload;
  if (!tier) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-4 py-3 shadow-xl text-sm">
      <p className="font-semibold text-foreground mb-1">{tier.label}</p>
      <p className="text-xs text-muted-foreground mb-2">{tier.range}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">Net P&L</span>
          <span
            className={`font-semibold ${
              tier.netPnL >= 0 ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {formatINR(tier.netPnL)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">Win Rate</span>
          <span className="font-semibold text-amber-400">
            {tier.winRate.toFixed(1)}%
          </span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">Trades</span>
          <span className="text-foreground font-semibold">
            {tier.tradeCount} ({tier.wins}W /{" "}
            {tier.tradeCount - tier.wins}L)
          </span>
        </div>
      </div>
    </div>
  );
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function PremiumTierMatrix({ data }: PremiumTierMatrixProps) {
  if (data.length === 0) return null;

  // Determine the most profitable tier for highlighting
  const bestTierIdx = data.reduce(
    (bestIdx, tier, idx, arr) =>
      tier.netPnL > arr[bestIdx].netPnL ? idx : bestIdx,
    0
  );

  const BAR_COLORS = {
    positive: "hsl(152, 69%, 45%)",
    negative: "hsl(0, 72%, 51%)",
    gold: "hsl(45, 93%, 50%)",
  };

  return (
    <Card className="border bg-card">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
            <Gem className="h-4 w-4 text-amber-400" />
            The Premium Sweet Spot: Cheap vs. Expensive Contracts
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Are you bleeding capital on cheap lottery tickets, or
            over-leveraging on expensive intrinsic value?
          </p>
        </div>
      </CardHeader>

      <CardContent>
        {/* Tier summary cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-6">
          {data.map((tier, idx) => {
            const isBest = idx === bestTierIdx;
            return (
              <div
                key={tier.tag}
                className={`rounded-lg border px-3 py-3 transition-all duration-200 ${
                  isBest
                    ? "border-amber-500/40 bg-amber-500/10 ring-1 ring-amber-500/20"
                    : "border-border bg-card"
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {isBest && (
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                      Best
                    </span>
                  )}
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider truncate">
                    {tier.label}
                  </span>
                </div>
                <div
                  className={`text-lg font-bold ${
                    isBest
                      ? "text-amber-400"
                      : tier.netPnL >= 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {formatINR(tier.netPnL)}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] text-muted-foreground">
                    WR {tier.winRate.toFixed(1)}%
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {tier.tradeCount} trades
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bar chart */}
        <div className="overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="h-[220px] md:h-[280px] w-full min-w-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                opacity={0.4}
              />
              <XAxis
                dataKey="tag"
                tick={{
                  fill: "hsl(var(--muted-foreground))",
                  fontSize: 12,
                }}
                axisLine={{ stroke: "hsl(var(--border))" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => formatINR(v)}
                tick={{
                  fill: "hsl(var(--muted-foreground))",
                  fontSize: 11,
                }}
                axisLine={false}
                tickLine={false}
                width={85}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "hsl(var(--muted))", opacity: 0.15 }}
              />
              <Bar
                dataKey="netPnL"
                name="Net P&L"
                radius={[6, 6, 0, 0]}
                barSize={52}
              >
                {data.map((entry, i) => (
                  <Cell
                    key={`bar-${i}`}
                    fill={
                      i === bestTierIdx
                        ? BAR_COLORS.gold
                        : entry.netPnL >= 0
                        ? BAR_COLORS.positive
                        : BAR_COLORS.negative
                    }
                    fillOpacity={i === bestTierIdx ? 1 : 0.8}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        </div>

        {/* Insight footer */}
        <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3">
          <p className="text-xs text-amber-300/90 leading-relaxed">
            <span className="font-semibold">Insight:</span> Your most
            profitable premium tier is{" "}
            <span className="font-bold text-amber-200">
              {data[bestTierIdx].label}
            </span>{" "}
            ({data[bestTierIdx].tag}) with{" "}
            <span className="font-bold text-amber-200">
              {formatINR(data[bestTierIdx].netPnL)}
            </span>{" "}
            at a{" "}
            <span className="font-bold text-amber-200">
              {data[bestTierIdx].winRate.toFixed(1)}%
            </span>{" "}
            win rate across {data[bestTierIdx].tradeCount} trades. Focus your
            capital allocation on this sweet spot.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
