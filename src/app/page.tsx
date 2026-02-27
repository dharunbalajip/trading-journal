"use client";

import React, { useState, useCallback, useMemo } from "react";
import { FileUploader } from "@/components/FileUploader";
import { MetricCards } from "@/components/MetricCards";
import { EquityCurveChart } from "@/components/EquityCurveChart";
import { DailyPnLChart } from "@/components/DailyPnLChart";
import { ScripBreakdownTable } from "@/components/ScripBreakdownTable";
import { parseGrowwExcel, parseCharges, Trade, ChargesSummary } from "@/lib/parseExcel";
import {
  calculateKPIs,
  calculateEquityCurve,
  calculateDailyPnL,
  calculateScripPerformance,
  calculateCallPutMetrics,
  calculateDayOfWeekPnL,
  calculateIntradayOvernight,
  calculateMaxDrawdown,
  calculatePositionSizeAnalytics,
  calculateOvertradingData,
  calculatePareto,
  calculateSequenceFatigue,
  calculateCapitalEfficiency,
  calculatePremiumTiers,
  calculateDoubleDip,
  calculateHeatmapData,
} from "@/lib/calculations";
import { CallPutCards } from "@/components/CallPutCards";
import { DayOfWeekChart } from "@/components/DayOfWeekChart";
import { IntradayOvernightCards } from "@/components/IntradayOvernightCards";
import { PositionSizeChart } from "@/components/PositionSizeChart";
import { CalendarHeatmap } from "@/components/CalendarHeatmap";
import { OvertradingScatter } from "@/components/OvertradingScatter";
import { AlgorithmicEdgeCards } from "@/components/AlgorithmicEdgeCards";
import { FrictionCostCards } from "@/components/FrictionCostCards";
import { ParetoMatrix } from "@/components/ParetoMatrix";
import { TradeSequenceFatigue } from "@/components/TradeSequenceFatigue";
import { CapitalEfficiencyCards } from "@/components/CapitalEfficiencyCards";
import { PremiumTierMatrix } from "@/components/PremiumTierMatrix";
import { DoubleDipCards } from "@/components/DoubleDipCards";
import {
  DateFilter,
  TimePeriod,
  getLatestTradeDate,
  filterTrades,
} from "@/components/DateFilter";
import { BarChart3, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ErrorBoundary } from "@/components/ErrorBoundary";

export default function HomePage() {
  // ── Raw data state ──────────────────────────────────────────────
  const [trades, setTrades] = useState<Trade[] | null>(null);
  const [charges, setCharges] = useState<ChargesSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");

  // ── Filter state ────────────────────────────────────────────────
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("all");
  const [customRange, setCustomRange] = useState({ from: "", to: "" });

  // ── Derived: latest trade date ──────────────────────────────────
  const latestTradeDate = useMemo(() => {
    if (!trades || trades.length === 0) return null;
    return getLatestTradeDate(trades);
  }, [trades]);

  // ── Derived: filtered trades ────────────────────────────────────
  const filteredTrades = useMemo(() => {
    if (!trades || trades.length === 0 || !latestTradeDate) return [];
    return filterTrades(trades, timePeriod, customRange, latestTradeDate);
  }, [trades, timePeriod, customRange, latestTradeDate]);

  // ── Derived: all metrics from filteredTrades ────────────────────
  const kpis = useMemo(
    () => (filteredTrades.length > 0 ? calculateKPIs(filteredTrades) : null),
    [filteredTrades]
  );

  const equityCurve = useMemo(
    () => (filteredTrades.length > 0 ? calculateEquityCurve(filteredTrades) : []),
    [filteredTrades]
  );

  const dailyPnL = useMemo(
    () => (filteredTrades.length > 0 ? calculateDailyPnL(filteredTrades) : []),
    [filteredTrades]
  );

  const { topWinners, topLosers } = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculateScripPerformance(filteredTrades)
        : { topWinners: [], topLosers: [] },
    [filteredTrades]
  );

  const callPutMetrics = useMemo(
    () =>
      filteredTrades.length > 0 ? calculateCallPutMetrics(filteredTrades) : null,
    [filteredTrades]
  );

  const dayOfWeekPnL = useMemo(
    () =>
      filteredTrades.length > 0 ? calculateDayOfWeekPnL(filteredTrades) : [],
    [filteredTrades]
  );

  const intradayOvernight = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculateIntradayOvernight(filteredTrades)
        : null,
    [filteredTrades]
  );

  const maxDrawdown = useMemo(
    () =>
      filteredTrades.length > 0 ? calculateMaxDrawdown(filteredTrades) : 0,
    [filteredTrades]
  );

  const positionSizeTiers = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculatePositionSizeAnalytics(filteredTrades)
        : [],
    [filteredTrades]
  );

  const overtradingData = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculateOvertradingData(filteredTrades)
        : [],
    [filteredTrades]
  );

  const paretoMetrics = useMemo(
    () =>
      filteredTrades.length > 0 ? calculatePareto(filteredTrades) : null,
    [filteredTrades]
  );

  const sequenceFatigue = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculateSequenceFatigue(filteredTrades)
        : [],
    [filteredTrades]
  );

  const capitalEfficiency = useMemo(
    () =>
      filteredTrades.length > 0
        ? calculateCapitalEfficiency(filteredTrades)
        : null,
    [filteredTrades]
  );

  const premiumTiers = useMemo(
    () =>
      filteredTrades.length > 0 ? calculatePremiumTiers(filteredTrades) : [],
    [filteredTrades]
  );

  const doubleDipMetrics = useMemo(
    () =>
      filteredTrades.length > 0 ? calculateDoubleDip(filteredTrades) : null,
    [filteredTrades]
  );

  const heatmapData = useMemo(
    () =>
      filteredTrades.length > 0 ? calculateHeatmapData(filteredTrades) : null,
    [filteredTrades]
  );

  // ── Filtered date range (for summary display) ──────────────────
  const filteredDateRange = useMemo(() => {
    if (filteredTrades.length === 0) return { from: null as Date | null, to: null as Date | null };
    const from = filteredTrades.reduce(
      (min, t) => (t.sellDate < min ? t.sellDate : min),
      filteredTrades[0].sellDate
    );
    const to = filteredTrades.reduce(
      (max, t) => (t.sellDate > max ? t.sellDate : max),
      filteredTrades[0].sellDate
    );
    return { from, to };
  }, [filteredTrades]);

  // ── File load handler ──────────────────────────────────────────
  const handleFileLoaded = useCallback((data: ArrayBuffer) => {
    try {
      setError(null);
      const parsedTrades = parseGrowwExcel(data);

      if (parsedTrades.length === 0) {
        setError("No valid trades found in the file. Please check the format.");
        return;
      }

      setTrades(parsedTrades);
      setCharges(parseCharges(data));
      setTimePeriod("all");
      setCustomRange({ from: "", to: "" });
    } catch (err) {
      console.error("Error parsing file:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to parse the Excel file. Please ensure it's a valid Groww export."
      );
    }
  }, []);

  const handleReset = () => {
    setTrades(null);
    setCharges(null);
    setError(null);
    setFileName("");
    setTimePeriod("all");
    setCustomRange({ from: "", to: "" });
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header — Glassmorphism sticky bar */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 pt-4 pb-2">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-500/20 p-2">
              <BarChart3 className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Trading Journal
              </h1>
              <p className="text-xs text-muted-foreground">
                P&L Dashboard & Forensic Analytics
              </p>
            </div>
          </div>
          {trades && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Upload New File
            </Button>
          )}
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* Upload View */}
        {!trades && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-full max-w-2xl">
              <div className="mb-8 text-center">
                <h2 className="text-3xl font-bold tracking-tight">
                  Analyze Your Trades
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Upload your Groww broker&apos;s .xlsx export to get instant
                  insights into your trading performance, psychology, and P&L
                  breakdown.
                </p>
              </div>
              <FileUploader onFileLoaded={handleFileLoaded} />
              <div className="mt-6 grid grid-cols-1 gap-4 text-center sm:grid-cols-3">
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-lg font-bold text-blue-400">KPIs</p>
                  <p className="text-xs text-muted-foreground">
                    Win Rate, R:R & more
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-lg font-bold text-emerald-400">Charts</p>
                  <p className="text-xs text-muted-foreground">
                    Equity Curve & Daily P&L
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-card p-3">
                  <p className="text-lg font-bold text-purple-400">Analysis</p>
                  <p className="text-xs text-muted-foreground">
                    Top Winners & Losers
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dashboard View */}
        {trades && kpis && (
          <div className="space-y-6">
            {/* Global Date Filter */}
            <DateFilter
              timePeriod={timePeriod}
              onTimePeriodChange={setTimePeriod}
              customRange={customRange}
              onCustomRangeChange={setCustomRange}
              totalTrades={trades.length}
              filteredCount={filteredTrades.length}
              filteredFrom={filteredDateRange.from}
              filteredTo={filteredDateRange.to}
            />

            {/* ── Tabbed Command Center ─────────────────────────── */}
            <Tabs defaultValue="overview" className="space-y-2">
              <TabsList className="sticky top-[57px] z-40 grid w-full grid-cols-2 gap-1 md:inline-flex md:w-auto md:grid-cols-none">
                <TabsTrigger value="overview">
                  📊 Overview
                </TabsTrigger>
                <TabsTrigger value="risk">
                  🛡️ Risk &amp; Capital
                </TabsTrigger>
                <TabsTrigger value="psychology">
                  🧠 Psychology
                </TabsTrigger>
                <TabsTrigger value="mechanics">
                  ⚙️ Mechanics
                </TabsTrigger>
              </TabsList>

              {/* ─── OVERVIEW ──────────────────────────────────── */}
              <TabsContent value="overview" className="space-y-6">
                <ErrorBoundary>
                {/* KPI Cards — full width (7 col grid) */}
                <MetricCards kpis={kpis} maxDrawdown={maxDrawdown} />

                {/* Algorithmic Edge — full width (3 col grid) */}
                <AlgorithmicEdgeCards kpis={kpis} />

                {/* Equity Curve + Daily P&L — side by side (both single Card) */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <EquityCurveChart data={equityCurve} />
                  <DailyPnLChart data={dailyPnL} />
                </div>

                {/* Consistency Heatmap — full width */}
                {heatmapData && heatmapData.days.length > 0 && (
                  <CalendarHeatmap data={heatmapData} />
                )}
                </ErrorBoundary>
              </TabsContent>

              {/* ─── RISK & CAPITAL ────────────────────────────── */}
              <TabsContent value="risk" className="space-y-6">
                <ErrorBoundary>
                {/* Capital Efficiency — full width (3 col grid) */}
                {capitalEfficiency && (
                  <CapitalEfficiencyCards metrics={capitalEfficiency} netPnL={kpis.grossPnL} />
                )}

                {/* Friction Costs — full width (3 col grid) */}
                {charges && charges.totalCharges > 0 && (
                  <FrictionCostCards charges={charges} grossPnL={kpis.grossPnL} />
                )}

                {/* Position Size + Premium Tier — side by side (both single Card) */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {positionSizeTiers.length > 0 && (
                    <PositionSizeChart data={positionSizeTiers} />
                  )}
                  {premiumTiers.length > 0 && (
                    <PremiumTierMatrix data={premiumTiers} />
                  )}
                </div>
                </ErrorBoundary>
              </TabsContent>

              {/* ─── PSYCHOLOGY ─────────────────────────────────── */}
              <TabsContent value="psychology" className="space-y-6">
                <ErrorBoundary>
                {/* Overtrading + Day of Week — side by side (both single Card) */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {overtradingData.length > 0 && (
                    <OvertradingScatter data={overtradingData} />
                  )}
                  {dayOfWeekPnL.length > 0 && (
                    <DayOfWeekChart data={dayOfWeekPnL} />
                  )}
                </div>

                {/* Trade Sequence Fatigue — full width (single Card with chart) */}
                {sequenceFatigue.length > 0 && (
                  <TradeSequenceFatigue data={sequenceFatigue} />
                )}

                {/* Double-Dip — full width (3 col grid) */}
                {doubleDipMetrics && (
                  <DoubleDipCards metrics={doubleDipMetrics} />
                )}

                {/* Pareto — full width (2 col grid + insight box) */}
                {paretoMetrics && (
                  <ParetoMatrix metrics={paretoMetrics} />
                )}
                </ErrorBoundary>
              </TabsContent>

              {/* ─── STRATEGY MECHANICS ────────────────────────── */}
              <TabsContent value="mechanics" className="space-y-6">
                <ErrorBoundary>
                {/* Call vs Put — full width (2 col grid) */}
                {callPutMetrics && (
                  <CallPutCards metrics={callPutMetrics} />
                )}

                {/* Intraday vs Overnight — full width (2 col grid) */}
                {intradayOvernight && (
                  <IntradayOvernightCards metrics={intradayOvernight} />
                )}

                {/* Scrip Breakdown — full width (2 col grid of tables) */}
                <ScripBreakdownTable
                  topWinners={topWinners}
                  topLosers={topLosers}
                />
                </ErrorBoundary>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-12">
        <div className="container mx-auto px-6 text-center">
          <p className="text-xs text-muted-foreground">
            Trading Journal Dashboard &bull; All data is processed locally in your
            browser. Nothing is uploaded to any server.
          </p>
        </div>
      </footer>
    </main>
  );
}
