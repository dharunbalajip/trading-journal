"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { KPIs, formatINR } from "@/lib/calculations";
import { Calculator, Sigma, Target } from "lucide-react";

interface AlgorithmicEdgeCardsProps {
  kpis: KPIs;
}

export function AlgorithmicEdgeCards({ kpis }: AlgorithmicEdgeCardsProps) {
  const pfColor =
    kpis.profitFactor >= 1.5
      ? "text-emerald-400"
      : kpis.profitFactor >= 1.0
      ? "text-amber-400"
      : "text-red-400";

  const pfBg =
    kpis.profitFactor >= 1.5
      ? "bg-emerald-500/10 border-emerald-500/20"
      : kpis.profitFactor >= 1.0
      ? "bg-amber-500/10 border-amber-500/20"
      : "bg-red-500/10 border-red-500/20";

  const evColor = kpis.expectancy >= 0 ? "text-emerald-400" : "text-red-400";
  const evBg =
    kpis.expectancy >= 0
      ? "bg-emerald-500/10 border-emerald-500/20"
      : "bg-red-500/10 border-red-500/20";

  const pfDisplay =
    kpis.profitFactor === Infinity ? "∞" : kpis.profitFactor.toFixed(2);

  const evDisplay =
    kpis.expectancy >= 0
      ? `+${formatINR(kpis.expectancy)}`
      : formatINR(kpis.expectancy);

  const kellyColor = kpis.halfKelly > 0 ? "text-cyan-400" : "text-red-400";
  const kellyBg = kpis.halfKelly > 0
    ? "bg-cyan-500/10 border-cyan-500/20"
    : "bg-red-500/10 border-red-500/20";

  const rrDisplay = kpis.riskRewardRatio === Infinity ? "∞" : kpis.riskRewardRatio.toFixed(2);

  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        Algorithmic Edge & Position Sizing
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Profit Factor */}
        <Card className={`border ${pfBg} transition-all duration-200 hover:scale-[1.01]`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Profit Factor
            </CardTitle>
            <Calculator className={`h-4 w-4 ${pfColor}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${pfColor}`}>{pfDisplay}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Gross Profit generated for every ₹1 of Gross Loss.
            </p>
          </CardContent>
        </Card>

        {/* Mathematical Expectancy */}
        <Card className={`border ${evBg} transition-all duration-200 hover:scale-[1.01]`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Mathematical Expectancy (EV per Trade)
            </CardTitle>
            <Sigma className={`h-4 w-4 ${evColor}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${evColor}`}>{evDisplay}</div>
            <p className="text-xs text-muted-foreground mt-2">
              The statistical expected value added to your account every time you
              execute a trade.
            </p>
          </CardContent>
        </Card>

        {/* Kelly Criterion */}
        <Card className={`border ${kellyBg} transition-all duration-200 hover:scale-[1.01]`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Optimal Risk Per Trade (Half-Kelly)
            </CardTitle>
            <Target className={`h-4 w-4 ${kellyColor}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${kellyColor}`}>
              {kpis.halfKelly.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Based on your {kpis.winRate.toFixed(0)}% Win Rate and {rrDisplay} RR,
              never risk more than this % of capital on a single trade.
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Full Kelly: {kpis.kellyFraction.toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
