"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IntradayOvernightMetrics, formatINR } from "@/lib/calculations";
import { Zap, Moon } from "lucide-react";

interface IntradayOvernightCardsProps {
  metrics: IntradayOvernightMetrics;
}

export function IntradayOvernightCards({ metrics }: IntradayOvernightCardsProps) {
  const { intradayTrades, intradayPnL, overnightTrades, overnightPnL } = metrics;

  if (intradayTrades === 0 && overnightTrades === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
        Trading Style: Intraday vs. Positional
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Intraday Card */}
        <Card className="border border-amber-500/20 bg-amber-500/5 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber-400" />
              Intraday
            </CardTitle>
            <span className="text-xs text-muted-foreground">Same-day close</span>
          </CardHeader>
          <CardContent>
            {intradayTrades === 0 ? (
              <p className="text-sm text-muted-foreground">
                No intraday trades found.
              </p>
            ) : (
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-3xl font-bold text-amber-400">
                    {intradayTrades}
                  </span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {intradayTrades === 1 ? "trade" : "trades"}
                  </span>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <p className="text-xs text-muted-foreground">Net P&L</p>
                  <p
                    className={`text-lg font-semibold ${
                      intradayPnL >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {formatINR(intradayPnL)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Overnight / Positional Card */}
        <Card className="border border-indigo-500/20 bg-indigo-500/5 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Moon className="h-4 w-4 text-indigo-400" />
              Overnight / Positional
            </CardTitle>
            <span className="text-xs text-muted-foreground">Held 1+ days</span>
          </CardHeader>
          <CardContent>
            {overnightTrades === 0 ? (
              <p className="text-sm text-muted-foreground">
                No overnight trades found.
              </p>
            ) : (
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-3xl font-bold text-indigo-400">
                    {overnightTrades}
                  </span>
                  <span className="ml-2 text-sm text-muted-foreground">
                    {overnightTrades === 1 ? "trade" : "trades"}
                  </span>
                </div>
                <div className="h-10 w-px bg-border" />
                <div>
                  <p className="text-xs text-muted-foreground">Net P&L</p>
                  <p
                    className={`text-lg font-semibold ${
                      overnightPnL >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {formatINR(overnightPnL)}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
