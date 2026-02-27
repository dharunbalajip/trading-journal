import { Trade } from "./parseExcel";

// ── Safe math helpers ────────────────────────────────────────────────

/** Divide safely — returns `fallback` when divisor is 0 or result is NaN/Infinity. */
function safeDivide(numerator: number, denominator: number, fallback = 0): number {
  if (denominator === 0 || !isFinite(denominator)) return fallback;
  const result = numerator / denominator;
  return isFinite(result) ? result : fallback;
}

/** Clamp a number: if Infinity/NaN, return the fallback. */
function safeNumber(value: number, fallback = 0): number {
  return isFinite(value) ? value : fallback;
}

export interface KPIs {
  grossPnL: number;
  totalTrades: number;
  winRate: number;
  avgWin: number;
  avgLoss: number;
  riskRewardRatio: number;
  winningTrades: number;
  losingTrades: number;
  profitFactor: number;
  expectancy: number;
  kellyFraction: number;
  halfKelly: number;
}

export interface DailyPnL {
  date: string;
  pnl: number;
}

export interface EquityCurvePoint {
  date: string;
  cumulativePnL: number;
}

export interface ScripPerformance {
  scripName: string;
  totalPnL: number;
  tradeCount: number;
}

export interface CallPutMetrics {
  totalCalls: number;
  callWinRate: number;
  callPnL: number;
  totalPuts: number;
  putWinRate: number;
  putPnL: number;
}

/**
 * Categorize trades into Calls and Puts based on Scrip Name,
 * then calculate win rates and totals for each.
 */
export function calculateCallPutMetrics(trades: Trade[]): CallPutMetrics {
  const callPattern = /\b(call|ce)\b/i;
  const putPattern = /\b(put|pe)\b/i;

  const calls = trades.filter((t) => callPattern.test(t.scripName));
  const puts = trades.filter((t) => putPattern.test(t.scripName));

  const totalCalls = calls.length;
  const totalPuts = puts.length;

  const callWins = calls.filter((t) => t.realizedPnL > 0).length;
  const putWins = puts.filter((t) => t.realizedPnL > 0).length;

  const callWinRate = totalCalls > 0 ? (callWins / totalCalls) * 100 : 0;
  const putWinRate = totalPuts > 0 ? (putWins / totalPuts) * 100 : 0;

  const callPnL = calls.reduce((sum, t) => sum + t.realizedPnL, 0);
  const putPnL = puts.reduce((sum, t) => sum + t.realizedPnL, 0);

  return { totalCalls, callWinRate, callPnL, totalPuts, putWinRate, putPnL };
}

export interface DayOfWeekPnL {
  day: string;
  pnl: number;
}

export interface DisciplineBreachMetrics {
  disciplineBreaches: number;
  breachCapitalLost: number;
}

/**
 * Group trades by the weekday of their Sell Date and sum P&L per day.
 * Returns Mon–Fri only, with 0 for days that had no trades.
 */
export function calculateDayOfWeekPnL(trades: Trade[]): DayOfWeekPnL[] {
  const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const dayMap: Record<string, number> = {};
  dayNames.forEach((d) => (dayMap[d] = 0));

  // JS getDay(): 0=Sun,1=Mon,...6=Sat → map 1-5 to Mon-Fri
  const jsIndexToName: Record<number, string> = {
    1: "Monday",
    2: "Tuesday",
    3: "Wednesday",
    4: "Thursday",
    5: "Friday",
  };

  for (const trade of trades) {
    if (isNaN(trade.sellDate.getTime())) continue;
    const jsDay = trade.sellDate.getDay();
    const name = jsIndexToName[jsDay];
    if (name) {
      dayMap[name] += trade.realizedPnL;
    }
  }

  return dayNames.map((day) => ({
    day,
    pnl: Math.round(dayMap[day] * 100) / 100,
  }));
}

/**
 * Find trades where Realized P&L < -2000 (discipline breaches).
 * Returns the count and total capital lost from those trades.
 */
export function calculateDisciplineBreaches(
  trades: Trade[]
): DisciplineBreachMetrics {
  const breachTrades = trades.filter((t) => t.realizedPnL < -2000);
  const disciplineBreaches = breachTrades.length;
  const breachCapitalLost = breachTrades.reduce(
    (sum, t) => sum + t.realizedPnL,
    0
  );
  return {
    disciplineBreaches,
    breachCapitalLost: Math.round(breachCapitalLost * 100) / 100,
  };
}

export interface IntradayOvernightMetrics {
  intradayTrades: number;
  intradayPnL: number;
  overnightTrades: number;
  overnightPnL: number;
}

export interface PositionSizeTier {
  quantity: number;
  label: string;
  totalTrades: number;
  winRate: number;
  netPnL: number;
}

export interface OvertradingPoint {
  date: string;
  tradeCount: number;
  dailyPnL: number;
}

export interface ParetoMetrics {
  totalWinners: number;
  totalGrossProfit: number;
  top20Count: number;
  top20PnL: number;
  top20Percentage: number;
  bottom80Count: number;
  bottom80PnL: number;
  bottom80Percentage: number;
}

/**
 * Pareto Principle (80/20 Rule) analysis on winning trades.
 * Shows how concentrated profits are in the top 20% of winners.
 */
export function calculatePareto(trades: Trade[]): ParetoMetrics | null {
  const winners = trades
    .filter((t) => t.realizedPnL > 0)
    .sort((a, b) => b.realizedPnL - a.realizedPnL);

  if (winners.length === 0) return null;

  const totalGrossProfit = winners.reduce((sum, t) => sum + t.realizedPnL, 0);
  const top20Count = Math.ceil(winners.length * 0.2);
  const top20Trades = winners.slice(0, top20Count);
  const bottom80Trades = winners.slice(top20Count);

  const top20PnL = top20Trades.reduce((sum, t) => sum + t.realizedPnL, 0);
  const bottom80PnL = bottom80Trades.reduce((sum, t) => sum + t.realizedPnL, 0);

  const top20Percentage = totalGrossProfit > 0 ? (top20PnL / totalGrossProfit) * 100 : 0;
  const bottom80Percentage = totalGrossProfit > 0 ? (bottom80PnL / totalGrossProfit) * 100 : 0;

  return {
    totalWinners: winners.length,
    totalGrossProfit: Math.round(totalGrossProfit * 100) / 100,
    top20Count,
    top20PnL: Math.round(top20PnL * 100) / 100,
    top20Percentage: Math.round(top20Percentage * 10) / 10,
    bottom80Count: bottom80Trades.length,
    bottom80PnL: Math.round(bottom80PnL * 100) / 100,
    bottom80Percentage: Math.round(bottom80Percentage * 10) / 10,
  };
}

/**
 * Calculate maximum drawdown from the equity curve.
 * Iterates through cumulative P&L, tracking the peak and measuring the
 * largest drop from peak to trough.
 */
export function calculateMaxDrawdown(trades: Trade[]): number {
  const curve = calculateEquityCurve(trades);
  if (curve.length === 0) return 0;

  let peak = -Infinity;
  let maxDD = 0;

  for (const point of curve) {
    if (point.cumulativePnL > peak) {
      peak = point.cumulativePnL;
    }
    const drawdown = peak - point.cumulativePnL;
    if (drawdown > maxDD) {
      maxDD = drawdown;
    }
  }

  return Math.round(maxDD * 100) / 100;
}

/**
 * Group trades by Quantity and calculate performance per tier.
 * If there are more than 8 unique quantities, show the top 8 most
 * frequently traded quantities.
 */
export function calculatePositionSizeAnalytics(trades: Trade[]): PositionSizeTier[] {
  const qtyMap = new Map<number, Trade[]>();

  for (const trade of trades) {
    const qty = trade.quantity;
    if (!qtyMap.has(qty)) qtyMap.set(qty, []);
    qtyMap.get(qty)!.push(trade);
  }

  let tiers: PositionSizeTier[] = Array.from(qtyMap.entries()).map(
    ([quantity, group]) => {
      const totalTrades = group.length;
      const wins = group.filter((t) => t.realizedPnL > 0).length;
      const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;
      const netPnL = group.reduce((sum, t) => sum + t.realizedPnL, 0);

      return {
        quantity,
        label: `Qty ${quantity}`,
        totalTrades,
        winRate: Math.round(winRate * 10) / 10,
        netPnL: Math.round(netPnL * 100) / 100,
      };
    }
  );

  // Sort by quantity numerically
  tiers.sort((a, b) => a.quantity - b.quantity);

  return tiers;
}

/**
 * Group trades by Sell Date and return trade count + daily P&L per day.
 * Used for the Overtrading Scatter Plot.
 */
export function calculateOvertradingData(trades: Trade[]): OvertradingPoint[] {
  const dayMap = new Map<string, { pnl: number; count: number }>();

  for (const trade of trades) {
    const key = formatDateKey(trade.sellDate);
    if (key === "Unknown") continue;
    const existing = dayMap.get(key) ?? { pnl: 0, count: 0 };
    existing.pnl += trade.realizedPnL;
    existing.count += 1;
    dayMap.set(key, existing);
  }

  return Array.from(dayMap.entries())
    .map(([date, { pnl, count }]) => ({
      date,
      tradeCount: count,
      dailyPnL: Math.round(pnl * 100) / 100,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Compare Buy Date and Sell Date to categorize each trade as
 * Intraday (same day) or Overnight/Positional (held 1+ days).
 */
export function calculateIntradayOvernight(
  trades: Trade[]
): IntradayOvernightMetrics {
  const intraday: Trade[] = [];
  const overnight: Trade[] = [];

  for (const trade of trades) {
    const buy = trade.buyDate;
    const sell = trade.sellDate;
    if (isNaN(buy.getTime()) || isNaN(sell.getTime())) continue;

    const sameDay =
      buy.getFullYear() === sell.getFullYear() &&
      buy.getMonth() === sell.getMonth() &&
      buy.getDate() === sell.getDate();

    if (sameDay) {
      intraday.push(trade);
    } else {
      overnight.push(trade);
    }
  }

  return {
    intradayTrades: intraday.length,
    intradayPnL: Math.round(
      intraday.reduce((sum, t) => sum + t.realizedPnL, 0) * 100
    ) / 100,
    overnightTrades: overnight.length,
    overnightPnL: Math.round(
      overnight.reduce((sum, t) => sum + t.realizedPnL, 0) * 100
    ) / 100,
  };
}

/**
 * Format a number as Indian Rupees.
 */
export function formatINR(value: number): string {
  if (!isFinite(value)) return value > 0 ? "∞" : value < 0 ? "-∞" : "₹0.00";
  const absValue = Math.abs(value);
  const formatted = absValue.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value < 0 ? "-" : ""}₹${formatted}`;
}

/**
 * Calculate all KPIs from an array of trades.
 */
export function calculateKPIs(trades: Trade[]): KPIs {
  const totalTrades = trades.length;
  const grossPnL = trades.reduce((sum, t) => sum + t.realizedPnL, 0);

  const winners = trades.filter((t) => t.realizedPnL > 0);
  const losers = trades.filter((t) => t.realizedPnL < 0);

  const winningTrades = winners.length;
  const losingTrades = losers.length;

  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  const avgWin =
    winningTrades > 0
      ? winners.reduce((sum, t) => sum + t.realizedPnL, 0) / winningTrades
      : 0;

  const avgLoss =
    losingTrades > 0
      ? losers.reduce((sum, t) => sum + t.realizedPnL, 0) / losingTrades
      : 0;

  const riskRewardRatio =
    avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : avgWin > 0 ? 999.99 : 0;

  const grossProfit = winners.reduce((sum, t) => sum + t.realizedPnL, 0);
  const grossLoss = Math.abs(losers.reduce((sum, t) => sum + t.realizedPnL, 0));
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 999.99 : 0;

  const winRateDec = totalTrades > 0 ? winningTrades / totalTrades : 0;
  const lossRateDec = 1 - winRateDec;
  const expectancy = (winRateDec * avgWin) - (lossRateDec * Math.abs(avgLoss));

  const kellyRaw = riskRewardRatio > 0 && riskRewardRatio < 999
    ? winRateDec - ((1 - winRateDec) / riskRewardRatio)
    : 0;
  const kellyFraction = Math.max(0, kellyRaw) * 100;
  const halfKelly = kellyFraction / 2;

  return {
    grossPnL: safeNumber(grossPnL),
    totalTrades,
    winRate: safeNumber(winRate),
    avgWin: safeNumber(avgWin),
    avgLoss: safeNumber(avgLoss),
    riskRewardRatio: safeNumber(riskRewardRatio),
    winningTrades,
    losingTrades,
    profitFactor: safeNumber(Math.round(profitFactor * 100) / 100),
    expectancy: safeNumber(Math.round(expectancy * 100) / 100),
    kellyFraction: safeNumber(Math.round(kellyFraction * 10) / 10),
    halfKelly: safeNumber(Math.round(halfKelly * 10) / 10),
  };
}

/**
 * Format a date to "DD MMM YYYY" for display, or "YYYY-MM-DD" for sorting.
 */
function formatDateKey(date: Date): string {
  if (isNaN(date.getTime())) return "Unknown";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Group trades by sell date and calculate daily net P&L.
 */
export function calculateDailyPnL(trades: Trade[]): DailyPnL[] {
  const dailyMap = new Map<string, number>();

  for (const trade of trades) {
    const key = formatDateKey(trade.sellDate);
    if (key === "Unknown") continue;
    dailyMap.set(key, (dailyMap.get(key) ?? 0) + trade.realizedPnL);
  }

  return Array.from(dailyMap.entries())
    .map(([date, pnl]) => ({ date, pnl: Math.round(pnl * 100) / 100 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Calculate the equity curve (cumulative P&L over time).
 */
export function calculateEquityCurve(trades: Trade[]): EquityCurvePoint[] {
  const daily = calculateDailyPnL(trades);
  let cumulative = 0;

  return daily.map((d) => {
    cumulative += d.pnl;
    return {
      date: d.date,
      cumulativePnL: Math.round(cumulative * 100) / 100,
    };
  });
}

// ── Consistency Matrix (Calendar Heatmap) ───────────────────────────

export interface HeatmapDay {
  /** YYYY-MM-DD */
  date: string;
  /** 0 = Sun, 1 = Mon … 6 = Sat */
  dayOfWeek: number;
  /** Week column index (0-based from start of range) */
  weekIndex: number;
  pnl: number;
  tradeCount: number;
}

export interface HeatmapData {
  days: HeatmapDay[];
  totalWeeks: number;
  maxProfit: number;
  maxLoss: number;
  totalTradingDays: number;
  longestWinStreak: number;
  highestDailyProfit: number;
  highestDailyProfitDate: string;
}

/**
 * Build a full calendar grid from the earliest sell-date to the latest,
 * filling gaps with pnl=0.  Used for a GitHub-style heatmap.
 */
export function calculateHeatmapData(trades: Trade[]): HeatmapData | null {
  if (trades.length === 0) return null;

  // 1. Aggregate daily P&L and trade count
  const pnlMap = new Map<string, number>();
  const countMap = new Map<string, number>();

  for (const t of trades) {
    const key = formatDateKey(t.sellDate);
    if (key === "Unknown") continue;
    pnlMap.set(key, (pnlMap.get(key) ?? 0) + t.realizedPnL);
    countMap.set(key, (countMap.get(key) ?? 0) + 1);
  }

  // 2. Determine date range
  const sortedKeys = Array.from(pnlMap.keys()).sort();
  if (sortedKeys.length === 0) return null;

  const startDate = new Date(sortedKeys[0] + "T00:00:00");
  const endDate = new Date(sortedKeys[sortedKeys.length - 1] + "T00:00:00");

  // Align start to Sunday (beginning of the week)
  const alignedStart = new Date(startDate);
  alignedStart.setDate(alignedStart.getDate() - alignedStart.getDay());

  // 3. Fill in every day
  const days: HeatmapDay[] = [];
  const cursor = new Date(alignedStart);
  let weekIndex = 0;
  let prevDay = cursor.getDay() - 1; // initialise so first iteration bumps correctly

  while (cursor <= endDate) {
    const dow = cursor.getDay();
    if (dow === 0 && days.length > 0) weekIndex++;

    const key = formatDateKey(cursor);
    const pnl = pnlMap.get(key) ?? 0;
    const tradeCount = countMap.get(key) ?? 0;

    days.push({
      date: key,
      dayOfWeek: dow,
      weekIndex,
      pnl: Math.round(pnl * 100) / 100,
      tradeCount,
    });

    prevDay = dow;
    cursor.setDate(cursor.getDate() + 1);
  }

  const totalWeeks = weekIndex + 1;

  // 4. Summary stats
  let maxProfit = 0;
  let maxLoss = 0;
  let totalTradingDays = 0;
  let longestWinStreak = 0;
  let currentStreak = 0;
  let highestDailyProfit = 0;
  let highestDailyProfitDate = "";

  // Iterate over actual trading days (sorted)
  for (const key of sortedKeys) {
    const pnl = pnlMap.get(key) ?? 0;
    totalTradingDays++;

    if (pnl > maxProfit) maxProfit = pnl;
    if (pnl < maxLoss) maxLoss = pnl;
    if (pnl > highestDailyProfit) {
      highestDailyProfit = pnl;
      highestDailyProfitDate = key;
    }

    if (pnl > 0) {
      currentStreak++;
      if (currentStreak > longestWinStreak) longestWinStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  return {
    days,
    totalWeeks,
    maxProfit: Math.round(maxProfit * 100) / 100,
    maxLoss: Math.round(maxLoss * 100) / 100,
    totalTradingDays,
    longestWinStreak,
    highestDailyProfit: Math.round(highestDailyProfit * 100) / 100,
    highestDailyProfitDate,
  };
}

// ── Premium Tier Matrix ─────────────────────────────────────────────

export interface PremiumTier {
  /** Display label, e.g. "Cheap / Lottery" */
  label: string;
  /** Short tag for chart axis */
  tag: string;
  /** Price range description */
  range: string;
  tradeCount: number;
  wins: number;
  winRate: number;
  netPnL: number;
}

/**
 * Bucket option trades by Buy Price into premium tiers and compute
 * tradeCount, winRate and netPnL per bucket.
 *
 * Tiers:
 *  1 – Cheap / Lottery   : buyPrice < 50
 *  2 – Mid-Range         : 50 ≤ buyPrice < 100
 *  3 – Expensive / High Δ: 100 ≤ buyPrice < 150
 *  4 – Deep ITM          : buyPrice ≥ 150
 */
export function calculatePremiumTiers(trades: Trade[]): PremiumTier[] {
  const tierDefs: {
    label: string;
    tag: string;
    range: string;
    test: (p: number) => boolean;
  }[] = [
    {
      label: "Cheap / Lottery",
      tag: "< ₹50",
      range: "Buy Price < ₹50",
      test: (p) => p < 50,
    },
    {
      label: "Mid-Range",
      tag: "₹50–100",
      range: "₹50 ≤ Buy Price < ₹100",
      test: (p) => p >= 50 && p < 100,
    },
    {
      label: "Expensive / High Δ",
      tag: "₹100–150",
      range: "₹100 ≤ Buy Price < ₹150",
      test: (p) => p >= 100 && p < 150,
    },
    {
      label: "Deep ITM",
      tag: "≥ ₹150",
      range: "Buy Price ≥ ₹150",
      test: (p) => p >= 150,
    },
  ];

  const buckets = tierDefs.map((def) => ({
    ...def,
    tradeCount: 0,
    wins: 0,
    netPnL: 0,
  }));

  for (const t of trades) {
    const price = t.buyPrice;
    if (price <= 0 || isNaN(price)) continue;

    for (const b of buckets) {
      if (b.test(price)) {
        b.tradeCount += 1;
        b.netPnL += t.realizedPnL;
        if (t.realizedPnL > 0) b.wins += 1;
        break;
      }
    }
  }

  return buckets
    .filter((b) => b.tradeCount > 0)
    .map((b) => ({
      label: b.label,
      tag: b.tag,
      range: b.range,
      tradeCount: b.tradeCount,
      wins: b.wins,
      winRate:
        b.tradeCount > 0
          ? Math.round((b.wins / b.tradeCount) * 1000) / 10
          : 0,
      netPnL: Math.round(b.netPnL * 100) / 100,
    }));
}

// ── Same-Strike Obsession (Double-Dip) ──────────────────────────────

export interface DoubleDipMetrics {
  /** Total "obsession groups" (same contract traded >1 time in a day) */
  obsessionGroups: number;
  /** First-attempt aggregates */
  firstAttemptPnL: number;
  firstAttemptWins: number;
  firstAttemptTotal: number;
  firstAttemptWinRate: number;
  /** Re-entry aggregates (trade #2, #3, …) */
  reEntryPnL: number;
  reEntryWins: number;
  reEntryTotal: number;
  reEntryWinRate: number;
  /** Delta: cost of re-entering */
  obsessionCost: number;
}

/**
 * Detect "double-dip" behaviour: trading the exact same contract
 * multiple times on the same sell-date.
 *
 * Composite key = sellDate (YYYY-MM-DD) + scripName.
 * Only groups with tradeCount > 1 are considered.
 * Within each group, the first trade (by original array index) is the
 * "original thesis"; every subsequent trade is a "re-entry".
 */
export function calculateDoubleDip(trades: Trade[]): DoubleDipMetrics | null {
  // Attach original index for ordering within groups
  const indexed = trades.map((t, i) => ({ trade: t, origIdx: i }));

  // Group by sellDate + scripName
  const groupMap = new Map<string, typeof indexed>();
  for (const item of indexed) {
    const dateKey = formatDateKey(item.trade.sellDate);
    const key = `${dateKey}||${item.trade.scripName}`;
    const arr = groupMap.get(key) ?? [];
    arr.push(item);
    groupMap.set(key, arr);
  }

  let obsessionGroups = 0;
  let firstPnL = 0;
  let firstWins = 0;
  let firstTotal = 0;
  let reEntryPnL = 0;
  let reEntryWins = 0;
  let reEntryTotal = 0;

  for (const group of Array.from(groupMap.values())) {
    if (group.length <= 1) continue; // no double-dip

    obsessionGroups += 1;
    // Sort by original index to preserve execution order
    group.sort((a, b) => a.origIdx - b.origIdx);

    // First attempt
    const first = group[0].trade;
    firstPnL += first.realizedPnL;
    if (first.realizedPnL > 0) firstWins += 1;
    firstTotal += 1;

    // Re-entries (#2, #3, …)
    for (let i = 1; i < group.length; i++) {
      const t = group[i].trade;
      reEntryPnL += t.realizedPnL;
      if (t.realizedPnL > 0) reEntryWins += 1;
      reEntryTotal += 1;
    }
  }

  if (obsessionGroups === 0) return null;

  return {
    obsessionGroups,
    firstAttemptPnL: Math.round(firstPnL * 100) / 100,
    firstAttemptWins: firstWins,
    firstAttemptTotal: firstTotal,
    firstAttemptWinRate:
      firstTotal > 0 ? Math.round((firstWins / firstTotal) * 1000) / 10 : 0,
    reEntryPnL: Math.round(reEntryPnL * 100) / 100,
    reEntryWins,
    reEntryTotal,
    reEntryWinRate:
      reEntryTotal > 0
        ? Math.round((reEntryWins / reEntryTotal) * 1000) / 10
        : 0,
    obsessionCost: Math.round(reEntryPnL * 100) / 100,
  };
}

// ── Capital Efficiency & ROI ────────────────────────────────────────

export interface CapitalEfficiencyMetrics {
  avgCapitalDeployed: number;
  avgWinnerROI: number;
  avgLoserROI: number;
  totalCapitalTurnover: number;
  validTrades: number;
}

/**
 * Calculate capital-efficiency metrics from trade data.
 *
 * Buy Value = buyPrice × quantity (total capital locked to open the position).
 * Trade ROI  = (realizedPnL / buyValue) × 100.
 *
 * Trades with buyValue ≤ 0 or NaN are excluded.
 */
export function calculateCapitalEfficiency(
  trades: Trade[]
): CapitalEfficiencyMetrics | null {
  const valid = trades.filter((t) => {
    const bv = t.buyPrice * t.quantity;
    return bv > 0 && !isNaN(bv);
  });

  if (valid.length === 0) return null;

  let sumBuyValue = 0;
  let sumWinnerROI = 0;
  let winnerCount = 0;
  let sumLoserROI = 0;
  let loserCount = 0;

  for (const t of valid) {
    const bv = t.buyPrice * t.quantity;
    sumBuyValue += bv;

    const roi = (t.realizedPnL / bv) * 100;

    if (t.realizedPnL > 0) {
      sumWinnerROI += roi;
      winnerCount += 1;
    } else if (t.realizedPnL < 0) {
      sumLoserROI += roi;
      loserCount += 1;
    }
  }

  return {
    avgCapitalDeployed: Math.round((sumBuyValue / valid.length) * 100) / 100,
    avgWinnerROI:
      winnerCount > 0
        ? Math.round((sumWinnerROI / winnerCount) * 100) / 100
        : 0,
    avgLoserROI:
      loserCount > 0
        ? Math.round((sumLoserROI / loserCount) * 100) / 100
        : 0,
    totalCapitalTurnover: Math.round(sumBuyValue * 100) / 100,
    validTrades: valid.length,
  };
}

// ── Trade Sequence Fatigue ──────────────────────────────────────────

export interface SequenceFatiguePoint {
  /** Display label: "1st Trade", "2nd Trade", … "6+ Trades" */
  label: string;
  /** Numeric key for sorting (1–6) */
  index: number;
  totalPnL: number;
  winRate: number;
  totalTrades: number;
  wins: number;
}

/**
 * Measure how the trader's edge degrades with each successive trade
 * taken within the same day.
 *
 * Algorithm:
 * 1. Sort trades by sell-date then by original array index (preserves
 *    CSV execution order within a day).
 * 2. Group by sell-date and assign an intra-day sequence index (1, 2, …).
 * 3. Bucket any sequence ≥ 6 into "6+".
 * 4. Per bucket → totalPnL, winRate.
 */
export function calculateSequenceFatigue(
  trades: Trade[]
): SequenceFatiguePoint[] {
  // Keep original insertion order via index
  const indexed = trades.map((t, i) => ({ trade: t, origIdx: i }));

  // Group by sell-date key
  const dailyMap = new Map<string, typeof indexed>();
  for (const item of indexed) {
    const key = formatDateKey(item.trade.sellDate);
    const arr = dailyMap.get(key) ?? [];
    arr.push(item);
    dailyMap.set(key, arr);
  }

  // For each day, sort by original index then assign 1-based sequence
  const buckets = new Map<
    number,
    { totalPnL: number; wins: number; total: number }
  >();

  for (const group of Array.from(dailyMap.values())) {
    group.sort((a, b) => a.origIdx - b.origIdx);
    group.forEach((item, seqIdx) => {
      const bucket = Math.min(seqIdx + 1, 6); // 1,2,3,4,5,6(=6+)
      const existing = buckets.get(bucket) ?? {
        totalPnL: 0,
        wins: 0,
        total: 0,
      };
      existing.totalPnL += item.trade.realizedPnL;
      if (item.trade.realizedPnL > 0) existing.wins += 1;
      existing.total += 1;
      buckets.set(bucket, existing);
    });
  }

  const ordinalLabel = (n: number): string => {
    if (n === 6) return "6+ Trades";
    const suffixes = ["th", "st", "nd", "rd"];
    const suffix = n <= 3 ? suffixes[n] : suffixes[0];
    return `${n}${suffix} Trade`;
  };

  const results: SequenceFatiguePoint[] = [];
  for (const [idx, data] of Array.from(buckets.entries())) {
    results.push({
      label: ordinalLabel(idx),
      index: idx,
      totalPnL: Math.round(data.totalPnL * 100) / 100,
      winRate:
        data.total > 0
          ? Math.round((data.wins / data.total) * 1000) / 10
          : 0,
      totalTrades: data.total,
      wins: data.wins,
    });
  }

  return results.sort((a, b) => a.index - b.index);
}

/**
 * Group trades by scrip name and calculate total P&L for each.
 * Returns top 5 winners and top 5 losers.
 */
export function calculateScripPerformance(trades: Trade[]): {
  topWinners: ScripPerformance[];
  topLosers: ScripPerformance[];
} {
  const scripMap = new Map<string, { totalPnL: number; tradeCount: number }>();

  for (const trade of trades) {
    const existing = scripMap.get(trade.scripName) ?? {
      totalPnL: 0,
      tradeCount: 0,
    };
    existing.totalPnL += trade.realizedPnL;
    existing.tradeCount += 1;
    scripMap.set(trade.scripName, existing);
  }

  const allScrips: ScripPerformance[] = Array.from(scripMap.entries()).map(
    ([scripName, data]) => ({
      scripName,
      totalPnL: Math.round(data.totalPnL * 100) / 100,
      tradeCount: data.tradeCount,
    })
  );

  const topWinners = [...allScrips]
    .filter((s) => s.totalPnL > 0)
    .sort((a, b) => b.totalPnL - a.totalPnL)
    .slice(0, 5);

  const topLosers = [...allScrips]
    .filter((s) => s.totalPnL < 0)
    .sort((a, b) => a.totalPnL - b.totalPnL)
    .slice(0, 5);

  return { topWinners, topLosers };
}
