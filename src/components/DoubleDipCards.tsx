"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DoubleDipMetrics, formatINR } from "@/lib/calculations";
import { Repeat, Target, AlertTriangle } from "lucide-react";

interface DoubleDipCardsProps {
  metrics: DoubleDipMetrics;
}

export function DoubleDipCards({ metrics }: DoubleDipCardsProps) {
  const costIsNegative = metrics.obsessionCost < 0;

  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">
        The Toxic Relationship: Same-Strike Obsession
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Across{" "}
        <span className="text-foreground font-medium">
          {metrics.obsessionGroups}
        </span>{" "}
        instances you traded the exact same contract more than once in a single
        day
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: The Original Thesis */}
        <Card className="border bg-card transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              The Original Thesis — Attempt #1
            </CardTitle>
            <Target className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                metrics.firstAttemptPnL >= 0
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {formatINR(metrics.firstAttemptPnL)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Net P&L on first entries
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Win Rate</span>
                <span className="text-foreground font-semibold">
                  {metrics.firstAttemptWinRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trades</span>
                <span className="text-foreground font-semibold">
                  {metrics.firstAttemptTotal} ({metrics.firstAttemptWins}W /{" "}
                  {metrics.firstAttemptTotal - metrics.firstAttemptWins}L)
                </span>
              </div>
            </div>

            {/* Win-rate bar */}
            <div className="mt-3 w-full h-2 rounded-full bg-blue-500/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-400 transition-all duration-700"
                style={{ width: `${metrics.firstAttemptWinRate}%` }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Card 2: The Double-Dip */}
        <Card
          className={`border transition-all duration-200 hover:scale-[1.01] ${
            costIsNegative
              ? "bg-red-500/5 border-red-500/20"
              : "bg-card"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              The Double-Dip — Attempts #2+
            </CardTitle>
            <Repeat className="h-4 w-4 text-orange-400" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                metrics.reEntryPnL >= 0
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {formatINR(metrics.reEntryPnL)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Net P&L on re-entries
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Win Rate</span>
                <span className="text-foreground font-semibold">
                  {metrics.reEntryWinRate.toFixed(1)}%
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Re-entries</span>
                <span className="text-foreground font-semibold">
                  {metrics.reEntryTotal} ({metrics.reEntryWins}W /{" "}
                  {metrics.reEntryTotal - metrics.reEntryWins}L)
                </span>
              </div>
            </div>

            {/* Win-rate bar */}
            <div className="mt-3 w-full h-2 rounded-full bg-orange-500/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-orange-400 transition-all duration-700"
                style={{ width: `${metrics.reEntryWinRate}%` }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Card 3: The Obsession Cost */}
        <Card
          className={`border transition-all duration-200 hover:scale-[1.01] ${
            costIsNegative
              ? "bg-red-500/10 border-red-500/30 ring-1 ring-red-500/20"
              : "bg-emerald-500/10 border-emerald-500/30"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              The Obsession Cost
            </CardTitle>
            <AlertTriangle
              className={`h-4 w-4 ${
                costIsNegative ? "text-red-400" : "text-emerald-400"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                costIsNegative ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {formatINR(metrics.obsessionCost)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {costIsNegative
                ? "Capital lost specifically from re-entering closed trades"
                : "Gained from re-entering — but is it sustainable?"}
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Win Rate Δ</span>
                <span
                  className={`font-semibold ${
                    metrics.reEntryWinRate - metrics.firstAttemptWinRate >= 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {(
                    metrics.reEntryWinRate - metrics.firstAttemptWinRate
                  ).toFixed(1)}
                  %
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Obsession Rate</span>
                <span className="text-foreground font-semibold">
                  {(
                    (metrics.reEntryTotal /
                      (metrics.firstAttemptTotal + metrics.reEntryTotal)) *
                    100
                  ).toFixed(0)}
                  % of trades are re-entries
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Concluding insight */}
      <div
        className={`mt-4 rounded-lg border px-4 py-3 ${
          costIsNegative
            ? "border-red-500/20 bg-red-500/5"
            : "border-emerald-500/20 bg-emerald-500/5"
        }`}
      >
        <p
          className={`text-xs leading-relaxed ${
            costIsNegative ? "text-red-300/90" : "text-emerald-300/90"
          }`}
        >
          <span className="font-semibold">Verdict:</span>{" "}
          {costIsNegative ? (
            <>
              You lost{" "}
              <span className="font-bold">
                {formatINR(Math.abs(metrics.obsessionCost))}
              </span>{" "}
              specifically by re-entering trades you had already closed. Your
              first-attempt win rate was{" "}
              <span className="font-bold">
                {metrics.firstAttemptWinRate.toFixed(1)}%
              </span>{" "}
              but dropped to{" "}
              <span className="font-bold">
                {metrics.reEntryWinRate.toFixed(1)}%
              </span>{" "}
              on re-entries. The market moved on — you didn&apos;t.
            </>
          ) : (
            <>
              Your re-entries added{" "}
              <span className="font-bold">
                {formatINR(metrics.obsessionCost)}
              </span>{" "}
              — but evaluate whether this edge is repeatable or just variance.
              Re-entry win rate:{" "}
              <span className="font-bold">
                {metrics.reEntryWinRate.toFixed(1)}%
              </span>
              .
            </>
          )}
        </p>
      </div>
    </div>
  );
}
