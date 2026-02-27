"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPIs, formatINR } from "@/lib/calculations";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Trophy,
  ShieldAlert,
  ArrowDownRight,
} from "lucide-react";

interface MetricCardsProps {
  kpis: KPIs;
  maxDrawdown?: number;
}

export function MetricCards({ kpis, maxDrawdown }: MetricCardsProps) {
  const cards = [
    {
      title: "Gross P&L",
      value: formatINR(kpis.grossPnL),
      icon: kpis.grossPnL >= 0 ? TrendingUp : TrendingDown,
      color: kpis.grossPnL >= 0 ? "text-emerald-400" : "text-red-400",
      bgColor:
        kpis.grossPnL >= 0
          ? "bg-emerald-500/10 border-emerald-500/20"
          : "bg-red-500/10 border-red-500/20",
    },
    {
      title: "Total Trades",
      value: kpis.totalTrades.toString(),
      icon: BarChart3,
      color: "text-blue-400",
      bgColor: "bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Win Rate",
      value: `${kpis.winRate.toFixed(1)}%`,
      icon: Target,
      color:
        kpis.winRate >= 50
          ? "text-emerald-400"
          : kpis.winRate >= 40
          ? "text-yellow-400"
          : "text-red-400",
      bgColor:
        kpis.winRate >= 50
          ? "bg-emerald-500/10 border-emerald-500/20"
          : kpis.winRate >= 40
          ? "bg-yellow-500/10 border-yellow-500/20"
          : "bg-red-500/10 border-red-500/20",
    },
    {
      title: "Average Win",
      value: formatINR(kpis.avgWin),
      icon: Trophy,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Average Loss",
      value: formatINR(kpis.avgLoss),
      icon: ShieldAlert,
      color: "text-red-400",
      bgColor: "bg-red-500/10 border-red-500/20",
    },
    {
      title: "Risk/Reward",
      value:
        kpis.riskRewardRatio === Infinity
          ? "∞"
          : kpis.riskRewardRatio.toFixed(2),
      icon: Target,
      color:
        kpis.riskRewardRatio >= 1.5
          ? "text-emerald-400"
          : kpis.riskRewardRatio >= 1
          ? "text-yellow-400"
          : "text-red-400",
      bgColor:
        kpis.riskRewardRatio >= 1.5
          ? "bg-emerald-500/10 border-emerald-500/20"
          : kpis.riskRewardRatio >= 1
          ? "bg-yellow-500/10 border-yellow-500/20"
          : "bg-red-500/10 border-red-500/20",
    },
    ...(maxDrawdown !== undefined
      ? [
          {
            title: "Max Drawdown",
            value: `-${formatINR(maxDrawdown)}`,
            icon: ArrowDownRight,
            color: "text-red-400",
            bgColor: "bg-red-500/10 border-red-500/20",
          },
        ]
      : []),
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card
            key={card.title}
            className={`border ${card.bgColor} transition-all duration-200 hover:scale-[1.02]`}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {card.title}
              </CardTitle>
              <Icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-xl font-bold ${card.color}`}>
                {card.value}
              </div>
              {card.title === "Win Rate" && (
                <p className="text-xs text-muted-foreground mt-1">
                  {kpis.winningTrades}W / {kpis.losingTrades}L
                </p>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
