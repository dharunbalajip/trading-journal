"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HeatmapData, formatINR } from "@/lib/calculations";
import { CalendarDays, Flame, Trophy } from "lucide-react";

interface CalendarHeatmapProps {
  data: HeatmapData;
}

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Map a P&L value to an hsl colour string. */
function pnlColor(
  pnl: number,
  maxProfit: number,
  maxLoss: number
): string {
  if (pnl === 0) return "hsl(var(--muted))";

  if (pnl > 0) {
    // Green scale: hsl(152 69% 45%) at max → hsl(152 30% 30%) at near-zero
    const intensity = maxProfit > 0 ? Math.min(pnl / maxProfit, 1) : 0;
    const lightness = 30 + intensity * 15; // 30→45
    const saturation = 30 + intensity * 39; // 30→69
    const opacity = 0.35 + intensity * 0.65; // 0.35→1
    return `hsla(152, ${saturation}%, ${lightness}%, ${opacity})`;
  }

  // Red scale
  const intensity =
    maxLoss < 0 ? Math.min(Math.abs(pnl) / Math.abs(maxLoss), 1) : 0;
  const lightness = 35 + intensity * 16;
  const saturation = 30 + intensity * 42;
  const opacity = 0.35 + intensity * 0.65;
  return `hsla(0, ${saturation}%, ${lightness}%, ${opacity})`;
}

function formatHeatmapDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Month labels placed above the grid at week boundaries. */
function getMonthLabels(
  days: HeatmapData["days"],
  totalWeeks: number
): { label: string; weekIndex: number }[] {
  const labels: { label: string; weekIndex: number }[] = [];
  let lastMonth = -1;

  for (const day of days) {
    const d = new Date(day.date + "T00:00:00");
    const m = d.getMonth();
    if (m !== lastMonth) {
      labels.push({
        label: d.toLocaleString("en-IN", { month: "short" }),
        weekIndex: day.weekIndex,
      });
      lastMonth = m;
    }
  }

  return labels;
}

export function CalendarHeatmap({ data }: CalendarHeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    day: HeatmapData["days"][0];
  } | null>(null);

  const monthLabels = useMemo(
    () => getMonthLabels(data.days, data.totalWeeks),
    [data.days, data.totalWeeks]
  );

  // Build a 2-D lookup: [weekIndex][dayOfWeek] → day
  const grid = useMemo(() => {
    const g = new Map<string, HeatmapData["days"][0]>();
    for (const d of data.days) {
      g.set(`${d.weekIndex}-${d.dayOfWeek}`, d);
    }
    return g;
  }, [data.days]);

  const CELL = 14; // px – cell size
  const GAP = 3;
  const ROW_LABEL_W = 28;
  const gridW = ROW_LABEL_W + data.totalWeeks * (CELL + GAP);

  return (
    <Card className="border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-emerald-400" />
          The Consistency Matrix: P&L Heatmap
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Every square is a day. Green = profit, Red = loss, Gray = no trades.
        </p>
      </CardHeader>

      <CardContent>
        {/* Heatmap grid */}
        <div className="w-full overflow-x-auto touch-pan-x pb-4 -mx-2 px-2 hide-scrollbar" style={{ WebkitOverflowScrolling: "touch" }}>
          <div
            data-heatmap-grid
            className="relative"
            style={{
              width: gridW,
              minWidth: gridW,
            }}
          >
            {/* Month labels */}
            <div
              className="flex text-[10px] text-muted-foreground mb-1"
              style={{ paddingLeft: ROW_LABEL_W }}
            >
              {monthLabels.map((m, i) => (
                <span
                  key={`${m.label}-${i}`}
                  className="absolute"
                  style={{
                    left: ROW_LABEL_W + m.weekIndex * (CELL + GAP),
                  }}
                >
                  {m.label}
                </span>
              ))}
            </div>

            {/* Grid rows (7 days) */}
            <div className="mt-4">
              {DAY_LABELS.map((label, dayIdx) => (
                <div
                  key={label}
                  className="flex items-center"
                  style={{ height: CELL + GAP }}
                >
                  {/* Row label – show only Mon, Wed, Fri */}
                  <span
                    className="text-[10px] text-muted-foreground flex-shrink-0"
                    style={{ width: ROW_LABEL_W }}
                  >
                    {dayIdx % 2 === 1 ? label : ""}
                  </span>

                  {/* Cells */}
                  {Array.from({ length: data.totalWeeks }, (_, wk) => {
                    const day = grid.get(`${wk}-${dayIdx}`);

                    if (!day) {
                      return (
                        <span
                          key={wk}
                          style={{
                            width: CELL,
                            height: CELL,
                            marginRight: GAP,
                          }}
                        />
                      );
                    }

                    return (
                      <span
                        key={wk}
                        className="rounded-[3px] cursor-pointer hover:ring-2 hover:ring-foreground/60 hover:z-10"
                        style={{
                          display: "inline-block",
                          width: CELL,
                          height: CELL,
                          marginRight: GAP,
                          backgroundColor: pnlColor(
                            day.pnl,
                            data.maxProfit,
                            data.maxLoss
                          ),
                        }}
                        onMouseEnter={(e) => {
                          const rect = (
                            e.currentTarget
                          ).getBoundingClientRect();
                          const parent = (
                            e.currentTarget
                          ).closest("[data-heatmap-grid]")!.getBoundingClientRect();
                          setTooltip({
                            x: rect.left - parent.left + CELL / 2,
                            y: rect.top - parent.top - 4,
                            day,
                          });
                        }}
                        onMouseLeave={() => setTooltip(null)}
                      />
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Tooltip */}
            {tooltip && (
              <div
                className="absolute z-50 pointer-events-none rounded-lg border border-border bg-card px-3 py-2 shadow-xl text-xs"
                style={{
                  left: tooltip.x,
                  top: tooltip.y,
                  transform: "translate(-50%, -100%)",
                }}
              >
                <p className="font-semibold text-foreground mb-1">
                  {formatHeatmapDate(tooltip.day.date)}
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">P&L</span>
                  <span
                    className={`font-bold ${
                      tooltip.day.pnl > 0
                        ? "text-emerald-400"
                        : tooltip.day.pnl < 0
                        ? "text-red-400"
                        : "text-muted-foreground"
                    }`}
                  >
                    {formatINR(tooltip.day.pnl)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">Trades</span>
                  <span className="text-foreground font-medium">
                    {tooltip.day.tradeCount}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Color legend */}
        <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground">
          <span>Less</span>
          {[0, 0.25, 0.5, 0.75, 1].map((i) => (
            <span
              key={`neg-${i}`}
              className="rounded-[2px]"
              style={{
                width: 12,
                height: 12,
                backgroundColor: pnlColor(
                  -(data.maxLoss ? Math.abs(data.maxLoss) * i : 1),
                  data.maxProfit,
                  data.maxLoss
                ),
              }}
            />
          ))}
          <span
            className="rounded-[2px]"
            style={{
              width: 12,
              height: 12,
              backgroundColor: "hsl(var(--muted))",
            }}
          />
          {[0.25, 0.5, 0.75, 1].map((i) => (
            <span
              key={`pos-${i}`}
              className="rounded-[2px]"
              style={{
                width: 12,
                height: 12,
                backgroundColor: pnlColor(
                  (data.maxProfit || 1) * i,
                  data.maxProfit,
                  data.maxLoss
                ),
              }}
            />
          ))}
          <span>More</span>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-1 gap-4 mt-6 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-3 text-center">
            <CalendarDays className="h-4 w-4 text-blue-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-foreground">
              {data.totalTradingDays}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Total Trading Days
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-3 text-center">
            <Flame className="h-4 w-4 text-orange-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-foreground">
              {data.longestWinStreak}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Longest Winning Streak
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 px-3 py-3 text-center">
            <Trophy className="h-4 w-4 text-emerald-400 mx-auto mb-1" />
            <div className="text-lg font-bold text-emerald-400">
              {formatINR(data.highestDailyProfit)}
            </div>
            <p className="text-[10px] text-muted-foreground">
              Highest Daily Profit
              {data.highestDailyProfitDate && (
                <span className="block">
                  {formatHeatmapDate(data.highestDailyProfitDate)}
                </span>
              )}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
