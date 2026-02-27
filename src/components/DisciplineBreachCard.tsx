"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DisciplineBreachMetrics, formatINR } from "@/lib/calculations";
import { AlertTriangle } from "lucide-react";

interface DisciplineBreachCardProps {
  metrics: DisciplineBreachMetrics;
}

export function DisciplineBreachCard({ metrics }: DisciplineBreachCardProps) {
  const { disciplineBreaches, breachCapitalLost } = metrics;

  return (
    <Card className="border border-orange-500/30 bg-orange-500/5 transition-all duration-200">
      <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-2">
        <div className="rounded-lg bg-orange-500/20 p-2">
          <AlertTriangle className="h-5 w-5 text-orange-400" />
        </div>
        <div className="flex-1">
          <CardTitle className="text-sm font-medium text-orange-300">
            Discipline Breaches (&gt; ₹2k Loss)
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <div>
            <span className="text-4xl font-bold text-orange-400">
              {disciplineBreaches}
            </span>
            <span className="ml-2 text-sm text-muted-foreground">
              {disciplineBreaches === 1 ? "trade" : "trades"}
            </span>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <p className="text-xs text-muted-foreground">Total Capital Bled</p>
            <p className="text-lg font-semibold text-red-400">
              {formatINR(breachCapitalLost)}
            </p>
          </div>
          <div className="ml-auto hidden sm:block">
            <p className="text-xs text-muted-foreground text-right max-w-[200px]">
              Trades with losses exceeding ₹2,000 indicate potential discipline
              failures. Review these positions.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
