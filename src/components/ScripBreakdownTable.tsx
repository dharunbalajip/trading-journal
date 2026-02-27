"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScripPerformance, formatINR } from "@/lib/calculations";
import { Trophy, AlertTriangle } from "lucide-react";

interface ScripTableProps {
  topWinners: ScripPerformance[];
  topLosers: ScripPerformance[];
}

function ScripRow({
  scrip,
  rank,
  type,
}: {
  scrip: ScripPerformance;
  rank: number;
  type: "winner" | "loser";
}) {
  const isWinner = type === "winner";
  return (
    <tr className="border-b border-border/50 transition-colors hover:bg-secondary/30">
      <td className="py-3 px-4 text-sm text-muted-foreground">{rank}</td>
      <td className="py-3 px-4 text-sm font-medium">{scrip.scripName}</td>
      <td className="py-3 px-4 text-sm text-center text-muted-foreground">
        {scrip.tradeCount}
      </td>
      <td
        className={`py-3 px-4 text-sm font-semibold text-right ${
          isWinner ? "text-emerald-400" : "text-red-400"
        }`}
      >
        {formatINR(scrip.totalPnL)}
      </td>
    </tr>
  );
}

export function ScripBreakdownTable({ topWinners, topLosers }: ScripTableProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Top Winners */}
      <Card className="border border-emerald-500/20 bg-emerald-500/5">
        <CardHeader className="flex flex-row items-center gap-2">
          <Trophy className="h-5 w-5 text-emerald-400" />
          <div>
            <CardTitle className="text-lg font-semibold text-emerald-400">
              Top 5 Winners
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Best performing contracts
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {topWinners.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No winning trades found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 px-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      #
                    </th>
                    <th className="py-2 px-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Scrip Name
                    </th>
                    <th className="py-2 px-4 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Trades
                    </th>
                    <th className="py-2 px-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Total P&L
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topWinners.map((scrip, idx) => (
                    <ScripRow
                      key={scrip.scripName}
                      scrip={scrip}
                      rank={idx + 1}
                      type="winner"
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Losers */}
      <Card className="border border-red-500/20 bg-red-500/5">
        <CardHeader className="flex flex-row items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <div>
            <CardTitle className="text-lg font-semibold text-red-400">
              Top 5 Losers
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Worst performing contracts
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {topLosers.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No losing trades found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="py-2 px-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      #
                    </th>
                    <th className="py-2 px-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Scrip Name
                    </th>
                    <th className="py-2 px-4 text-center text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Trades
                    </th>
                    <th className="py-2 px-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Total P&L
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topLosers.map((scrip, idx) => (
                    <ScripRow
                      key={scrip.scripName}
                      scrip={scrip}
                      rank={idx + 1}
                      type="loser"
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
