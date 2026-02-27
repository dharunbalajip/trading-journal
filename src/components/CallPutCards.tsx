"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CallPutMetrics, formatINR } from "@/lib/calculations";
import { TrendingUp, TrendingDown, Phone, PhoneOff } from "lucide-react";

interface CallPutCardsProps {
  metrics: CallPutMetrics;
}

function WinRateBar({ rate, color }: { rate: number; color: string }) {
  return (
    <div className="mt-3 space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Win Rate</span>
        <span className={`font-semibold ${color}`}>{rate.toFixed(1)}%</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-secondary">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            color === "text-emerald-400"
              ? "bg-emerald-500"
              : "bg-red-500"
          }`}
          style={{ width: `${Math.min(rate, 100)}%` }}
        />
      </div>
    </div>
  );
}

export function CallPutCards({ metrics }: CallPutCardsProps) {
  const {
    totalCalls,
    callWinRate,
    callPnL,
    totalPuts,
    putWinRate,
    putPnL,
  } = metrics;

  // Don't render the section if there are no option trades at all
  if (totalCalls === 0 && totalPuts === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
        Call vs. Put Performance
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Calls Card */}
        <Card className="border border-emerald-500/20 bg-emerald-500/5 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Phone className="h-4 w-4 text-emerald-400" />
              Call Options (CE)
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-emerald-400" />
          </CardHeader>
          <CardContent>
            {totalCalls === 0 ? (
              <p className="text-sm text-muted-foreground">
                No Call trades found.
              </p>
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-emerald-400">
                    {totalCalls}
                  </span>
                  <span className="text-sm text-muted-foreground">trades</span>
                </div>
                <p
                  className={`mt-1 text-sm font-medium ${
                    callPnL >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  Net P&L: {formatINR(callPnL)}
                </p>
                <WinRateBar
                  rate={callWinRate}
                  color={callWinRate >= 50 ? "text-emerald-400" : "text-red-400"}
                />
              </>
            )}
          </CardContent>
        </Card>

        {/* Puts Card */}
        <Card className="border border-red-500/20 bg-red-500/5 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <PhoneOff className="h-4 w-4 text-red-400" />
              Put Options (PE)
            </CardTitle>
            <TrendingDown className="h-5 w-5 text-red-400" />
          </CardHeader>
          <CardContent>
            {totalPuts === 0 ? (
              <p className="text-sm text-muted-foreground">
                No Put trades found.
              </p>
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-red-400">
                    {totalPuts}
                  </span>
                  <span className="text-sm text-muted-foreground">trades</span>
                </div>
                <p
                  className={`mt-1 text-sm font-medium ${
                    putPnL >= 0 ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  Net P&L: {formatINR(putPnL)}
                </p>
                <WinRateBar
                  rate={putWinRate}
                  color={putWinRate >= 50 ? "text-emerald-400" : "text-red-400"}
                />
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
