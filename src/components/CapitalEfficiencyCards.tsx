"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CapitalEfficiencyMetrics, formatINR } from "@/lib/calculations";
import { Wallet, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

interface CapitalEfficiencyCardsProps {
  metrics: CapitalEfficiencyMetrics;
  netPnL: number;
}

export function CapitalEfficiencyCards({
  metrics,
  netPnL,
}: CapitalEfficiencyCardsProps) {
  // Overall ROI on total capital turned over
  const overallROI =
    metrics.totalCapitalTurnover > 0
      ? (netPnL / metrics.totalCapitalTurnover) * 100
      : 0;

  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Capital Efficiency: Return on Capital Deployed (ROCE)
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Card 1: Average Bet Size */}
        <Card className="border bg-card transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Avg Bet Size
            </CardTitle>
            <Wallet className="h-4 w-4 text-blue-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatINR(metrics.avgCapitalDeployed)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              The average amount of cash you lock up per trade
            </p>
            <div className="mt-3 text-xs text-muted-foreground">
              <span>Across </span>
              <span className="text-foreground font-medium">
                {metrics.validTrades}
              </span>
              <span> trades</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Winner ROI vs Loser ROI */}
        <Card className="border bg-card transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              ROI per Trade Outcome
            </CardTitle>
            <div className="flex gap-1">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <TrendingDown className="h-4 w-4 text-red-400" />
            </div>
          </CardHeader>
          <CardContent>
            {/* Winner ROI */}
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">
                Avg ROI on Wins
              </span>
              <span className="text-lg font-bold text-emerald-400">
                +{Math.abs(metrics.avgWinnerROI).toFixed(2)}%
              </span>
            </div>

            {/* Divider */}
            <div className="my-2 border-t border-border" />

            {/* Loser ROI */}
            <div className="flex items-baseline justify-between">
              <span className="text-xs text-muted-foreground">
                Avg ROI on Losses
              </span>
              <span className="text-lg font-bold text-red-400">
                -{Math.abs(metrics.avgLoserROI).toFixed(2)}%
              </span>
            </div>

            {/* Edge summary */}
            <div className="mt-3 pt-2 border-t border-border">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-muted-foreground">
                  ROI Spread
                </span>
                <span
                  className={`text-sm font-semibold ${
                    metrics.avgWinnerROI + metrics.avgLoserROI > 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {(metrics.avgWinnerROI + metrics.avgLoserROI) > 0 ? "+" : ""}
                  {(metrics.avgWinnerROI + metrics.avgLoserROI).toFixed(2)}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Total Capital Turnover */}
        <Card className="border bg-card transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Total Capital Turnover
            </CardTitle>
            <RefreshCw className="h-4 w-4 text-purple-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {formatINR(metrics.totalCapitalTurnover)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total volume of money cycled through the market
            </p>

            {/* Overall yield on turnover */}
            <div className="mt-3 flex items-baseline justify-between text-xs">
              <span className="text-muted-foreground">Overall Yield</span>
              <span
                className={`font-semibold ${
                  overallROI >= 0 ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {overallROI >= 0 ? "+" : ""}
                {overallROI.toFixed(3)}%
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
