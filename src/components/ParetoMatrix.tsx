"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ParetoMetrics, formatINR } from "@/lib/calculations";
import { Crown, Fish } from "lucide-react";

interface ParetoMatrixProps {
  metrics: ParetoMetrics;
}

export function ParetoMatrix({ metrics }: ParetoMatrixProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">
        The Illusion of Effort: Where Does Your Wealth Actually Come From?
      </h3>
      <p className="text-xs text-muted-foreground mb-4">
        Pareto Principle (80/20 Rule) applied to your{" "}
        <span className="text-foreground font-medium">{metrics.totalWinners}</span>{" "}
        winning trades
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Card 1: The Whales — Top 20% */}
        <Card className="border bg-emerald-500/10 border-emerald-500/20 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              The Whales — Top 20% Trades
            </CardTitle>
            <Crown className="h-5 w-5 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-400">
              {metrics.top20Percentage.toFixed(1)}%
            </div>
            <p className="text-sm text-emerald-400/80 font-medium mt-1">
              of Total Profits
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trades</span>
                <span className="text-foreground font-semibold">
                  Just {metrics.top20Count}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Profit</span>
                <span className="text-emerald-400 font-semibold">
                  {formatINR(metrics.top20PnL)}
                </span>
              </div>
            </div>

            {/* Visual bar */}
            <div className="mt-4 w-full h-3 rounded-full bg-emerald-500/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400 transition-all duration-700"
                style={{ width: `${Math.min(metrics.top20Percentage, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Card 2: The Minnows — Bottom 80% */}
        <Card className="border bg-slate-500/10 border-slate-500/20 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              The Minnows — Bottom 80% Trades
            </CardTitle>
            <Fish className="h-5 w-5 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-slate-400">
              {metrics.bottom80Percentage.toFixed(1)}%
            </div>
            <p className="text-sm text-slate-400/80 font-medium mt-1">
              of Total Profits
            </p>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trades</span>
                <span className="text-foreground font-semibold">
                  The Other {metrics.bottom80Count}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Profit</span>
                <span className="text-slate-400 font-semibold">
                  {formatINR(metrics.bottom80PnL)}
                </span>
              </div>
            </div>

            {/* Visual bar */}
            <div className="mt-4 w-full h-3 rounded-full bg-slate-500/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-slate-400 transition-all duration-700"
                style={{ width: `${Math.min(metrics.bottom80Percentage, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conclusion */}
      <div className="mt-4 rounded-lg border border-amber-500/20 bg-amber-500/5 px-4 py-3">
        <p className="text-xs text-amber-300/90 leading-relaxed">
          <span className="font-semibold">Insight:</span> Your top{" "}
          <span className="font-bold text-amber-200">{metrics.top20Count}</span>{" "}
          trades ({((metrics.top20Count / metrics.totalWinners) * 100).toFixed(0)}%)
          generated{" "}
          <span className="font-bold text-amber-200">
            {metrics.top20Percentage.toFixed(0)}%
          </span>{" "}
          of all profits. The remaining {metrics.bottom80Count} trades produced
          microscopic gains. Stop forcing trades and wait for the Whales.
        </p>
      </div>
    </div>
  );
}
