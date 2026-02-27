"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChargesSummary } from "@/lib/parseExcel";
import { formatINR } from "@/lib/calculations";
import { Receipt, PieChart, Wallet } from "lucide-react";

interface FrictionCostCardsProps {
  charges: ChargesSummary;
  grossPnL: number;
}

export function FrictionCostCards({ charges, grossPnL }: FrictionCostCardsProps) {
  const netPnL = grossPnL - charges.totalCharges;
  const grossProfit = Math.max(grossPnL, 0);
  const feeDrag = grossProfit > 0
    ? (charges.totalCharges / grossProfit) * 100
    : 0;
  const feeDragClamped = Math.min(feeDrag, 100);

  const netColor = netPnL >= 0 ? "text-emerald-400" : "text-red-400";
  const netBg = netPnL >= 0
    ? "bg-emerald-500/10 border-emerald-500/20"
    : "bg-red-500/10 border-red-500/20";

  return (
    <div>
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
        The Silent Killer: Friction Costs (Gross vs. Net)
      </h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Card 1: The Taxman */}
        <Card className="border bg-red-500/10 border-red-500/20 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Total Charges
            </CardTitle>
            <Receipt className="h-4 w-4 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">
              -{formatINR(charges.totalCharges)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Capital lost to Brokerage ({formatINR(charges.totalBrokerage)}),
              STT ({formatINR(charges.totalSTT)}), and Exchange Fees.
            </p>
          </CardContent>
        </Card>

        {/* Card 2: Fee Drag */}
        <Card className="border bg-amber-500/10 border-amber-500/20 transition-all duration-200 hover:scale-[1.01]">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Fee Drag
            </CardTitle>
            <PieChart className="h-4 w-4 text-amber-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-400">
              {feeDrag.toFixed(1)}%
            </div>
            {/* Progress bar */}
            <div className="mt-3 w-full h-2.5 rounded-full bg-amber-500/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-400 transition-all duration-500"
                style={{ width: `${feeDragClamped}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Percentage of your Gross Profits that went to your broker and the
              government.
            </p>
          </CardContent>
        </Card>

        {/* Card 3: True Net P&L */}
        <Card className={`border ${netBg} transition-all duration-200 hover:scale-[1.01]`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              True Net P&L
            </CardTitle>
            <Wallet className={`h-4 w-4 ${netColor}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${netColor}`}>
              {formatINR(netPnL)}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              The actual money you get to withdraw to your bank account.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
