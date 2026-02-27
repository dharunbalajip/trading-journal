"use client";

import React, { useState } from "react";
import { Trade } from "@/lib/parseExcel";
import { Calendar, Filter } from "lucide-react";

export type TimePeriod =
  | "all"
  | "last_session"
  | "last_30_days"
  | "current_fy"
  | "custom";

interface DateFilterProps {
  timePeriod: TimePeriod;
  onTimePeriodChange: (period: TimePeriod) => void;
  customRange: { from: string; to: string };
  onCustomRangeChange: (range: { from: string; to: string }) => void;
  totalTrades: number;
  filteredCount: number;
  filteredFrom: Date | null;
  filteredTo: Date | null;
}

const PERIOD_OPTIONS: { value: TimePeriod; label: string }[] = [
  { value: "all", label: "All Time" },
  { value: "current_fy", label: "Current FY" },
  { value: "last_30_days", label: "Last 30 Days" },
  { value: "last_session", label: "Last Session" },
  { value: "custom", label: "Custom Range" },
];

export function DateFilter({
  timePeriod,
  onTimePeriodChange,
  customRange,
  onCustomRangeChange,
  totalTrades,
  filteredCount,
  filteredFrom,
  filteredTo,
}: DateFilterProps) {
  const [pendingFrom, setPendingFrom] = useState(customRange.from);
  const [pendingTo, setPendingTo] = useState(customRange.to);

  const handleApplyCustom = () => {
    if (pendingFrom && pendingTo) {
      onCustomRangeChange({ from: pendingFrom, to: pendingTo });
    }
  };

  const formatDate = (d: Date | null) => {
    if (!d || isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
      {/* Row 1: Label + Toggle buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mr-1">
          <Filter className="h-4 w-4" />
          <span>Period</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onTimePeriodChange(opt.value)}
              className={`rounded-md px-3 py-2.5 text-xs font-medium transition-all duration-150 min-h-[44px] ${
                timePeriod === opt.value
                  ? "bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30"
                  : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Row 2: Custom date inputs (conditional) */}
      {timePeriod === "custom" && (
        <div className="flex flex-wrap items-center gap-3 pl-0.5">
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">From</label>
            <input
              type="date"
              value={pendingFrom}
              onChange={(e) => setPendingFrom(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/50 min-h-[44px]"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">To</label>
            <input
              type="date"
              value={pendingTo}
              onChange={(e) => setPendingTo(e.target.value)}
              className="rounded-md border border-border bg-background px-2.5 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500/50 min-h-[44px]"
            />
          </div>
          <button
            onClick={handleApplyCustom}
            disabled={!pendingFrom || !pendingTo}
            className="rounded-md bg-blue-500/20 px-4 py-2.5 text-xs font-medium text-blue-400 ring-1 ring-blue-500/30 transition-all hover:bg-blue-500/30 disabled:opacity-40 disabled:cursor-not-allowed min-h-[44px]"
          >
            Apply
          </button>
        </div>
      )}

      {/* Row 3: Summary text */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Calendar className="h-3.5 w-3.5" />
        <span>
          Showing{" "}
          <span className="font-medium text-foreground">{filteredCount}</span>
          {filteredCount !== totalTrades && (
            <span> of {totalTrades}</span>
          )}{" "}
          trades
          {filteredFrom && filteredTo && (
            <>
              {" "}from{" "}
              <span className="text-foreground">{formatDate(filteredFrom)}</span>
              {" "}to{" "}
              <span className="text-foreground">{formatDate(filteredTo)}</span>
            </>
          )}
        </span>
      </div>
    </div>
  );
}

// ── Filter logic (pure function, used in useMemo) ───────────────────

/**
 * Determine the latest sell date across all trades.
 * Returns epoch 0 if trades array is empty (guards against crash).
 */
export function getLatestTradeDate(trades: Trade[]): Date {
  if (!trades || trades.length === 0) return new Date(0);
  return trades.reduce(
    (max, t) => {
      if (!t.sellDate || isNaN(t.sellDate.getTime())) return max;
      return t.sellDate > max ? t.sellDate : max;
    },
    trades[0].sellDate
  );
}

/**
 * Filter trades based on the selected time period.
 */
export function filterTrades(
  trades: Trade[],
  timePeriod: TimePeriod,
  customRange: { from: string; to: string },
  latestTradeDate: Date
): Trade[] {
  switch (timePeriod) {
    case "all":
      return trades;

    case "last_session": {
      // Trades whose sell date matches latestTradeDate exactly (same day)
      const ld = latestTradeDate;
      return trades.filter((t) => {
        const sd = t.sellDate;
        return (
          sd.getFullYear() === ld.getFullYear() &&
          sd.getMonth() === ld.getMonth() &&
          sd.getDate() === ld.getDate()
        );
      });
    }

    case "last_30_days": {
      const cutoff = new Date(latestTradeDate);
      cutoff.setDate(cutoff.getDate() - 30);
      return trades.filter((t) => t.sellDate >= cutoff);
    }

    case "current_fy": {
      // Indian FY: April 1 → March 31
      // Month is 0-indexed: Jan=0, Feb=1, Mar=2, Apr=3
      const year = latestTradeDate.getFullYear();
      const month = latestTradeDate.getMonth();
      // If Jan–Mar (month 0–2), FY started previous calendar year
      const fyStartYear = month < 3 ? year - 1 : year;
      const fyStart = new Date(fyStartYear, 3, 1); // April 1
      // March 31 end-of-day — using month=3, day=0 trick for
      // leap-year-safe end date (day 0 of April = March 31)
      const fyEnd = new Date(fyStartYear + 1, 3, 0, 23, 59, 59, 999);
      return trades.filter(
        (t) => t.sellDate >= fyStart && t.sellDate <= fyEnd
      );
    }

    case "custom": {
      if (!customRange.from || !customRange.to) return trades;
      const from = new Date(customRange.from);
      const to = new Date(customRange.to);
      to.setHours(23, 59, 59, 999);
      return trades.filter((t) => t.sellDate >= from && t.sellDate <= to);
    }

    default:
      return trades;
  }
}
