import * as XLSX from "xlsx";

export interface Trade {
  scripName: string;
  quantity: number;
  buyDate: Date;
  buyPrice: number;
  sellDate: Date;
  sellPrice: number;
  realizedPnL: number;
  [key: string]: string | number | Date;
}

export interface ChargesSummary {
  totalBrokerage: number;
  totalSTT: number;
  totalCharges: number;
}

/**
 * Parse the "DD MMM YYYY" date format (e.g., "15 Jan 2024") into a JS Date.
 */
function parseDate(dateStr: string): Date {
  if (!dateStr || typeof dateStr !== "string") return new Date(NaN);
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length !== 3) return new Date(NaN);
  const [day, month, year] = parts;
  const monthMap: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const monthIndex = monthMap[month];
  if (monthIndex === undefined) return new Date(NaN);
  return new Date(parseInt(year), monthIndex, parseInt(day));
}

/**
 * Clean a P&L string: remove commas, currency symbols, and parse to float.
 */
function cleanPnL(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;
  const cleaned = value.replace(/[₹,\s]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Clean a numeric string (remove commas) and parse to float.
 */
function cleanNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value !== "string") return 0;
  const cleaned = value.replace(/[,\s]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

/**
 * Parse a Groww Excel export file.
 * Finds the header row by searching for "Scrip Name" in column A and "Quantity" in column B.
 * Skips summary rows at the top and "Total" rows.
 */
export function parseGrowwExcel(data: ArrayBuffer): Trade[] {
  const workbook = XLSX.read(data, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  // Find the header row
  let headerIndex = -1;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (
      row &&
      row.length >= 2 &&
      String(row[0]).trim() === "Scrip Name" &&
      String(row[1]).trim() === "Quantity"
    ) {
      headerIndex = i;
      break;
    }
  }

  if (headerIndex === -1) {
    throw new Error(
      'Could not find the header row. Expected a row starting with "Scrip Name" and "Quantity".'
    );
  }

  const headers = (rows[headerIndex] as string[]).map((h) =>
    String(h).trim()
  );

  // Map header names to indices
  const colIndex: Record<string, number> = {};
  headers.forEach((header, idx) => {
    colIndex[header] = idx;
  });

  const dataRows = rows.slice(headerIndex + 1);
  const trades: Trade[] = [];

  for (const row of dataRows) {
    if (!row || !Array.isArray(row)) continue;

    const scripName = String(row[colIndex["Scrip Name"]] ?? "").trim();

    // Skip blank or "Total" rows
    if (!scripName || scripName === "Total" || scripName === "undefined") {
      continue;
    }

    const trade: Trade = {
      scripName,
      quantity: Math.round(cleanNumber(row[colIndex["Quantity"]])),
      buyDate: parseDate(String(row[colIndex["Buy Date"]] ?? "")),
      buyPrice: cleanNumber(row[colIndex["Buy Price"]]),
      sellDate: parseDate(String(row[colIndex["Sell Date"]] ?? "")),
      sellPrice: cleanNumber(row[colIndex["Sell Price"]]),
      realizedPnL: cleanPnL(row[colIndex["Realized P&L"]] ?? row[colIndex["Realized P/L"]] ?? row[colIndex["P&L"]] ?? 0),
    };

    // ── Row-level validation: skip rows with invalid dates or NaN P&L ──
    if (isNaN(trade.sellDate.getTime())) continue;
    if (isNaN(trade.realizedPnL)) trade.realizedPnL = 0;
    if (isNaN(trade.buyPrice)) trade.buyPrice = 0;
    if (isNaN(trade.sellPrice)) trade.sellPrice = 0;
    if (isNaN(trade.quantity) || trade.quantity <= 0) trade.quantity = 1;

    trades.push(trade);
  }

  console.log(`Parsed ${trades.length} trades from Excel file.`);
  console.log("Sample trades:", trades.slice(0, 3));

  return trades;
}

/**
 * Extract Brokerage, STT, and Total charges from the summary section
 * at the top of a Groww Excel export (the rows before the trade header).
 *
 * Scans for rows where column A contains "Brokerage", "STT", or "Total"
 * (case-insensitive, trimmed) and reads the numeric value from column B.
 */
export function parseCharges(data: ArrayBuffer): ChargesSummary {
  const workbook = XLSX.read(data, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows: unknown[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  // Find the header row to know where summary ends
  let headerIndex = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (
      row &&
      row.length >= 2 &&
      String(row[0]).trim() === "Scrip Name" &&
      String(row[1]).trim() === "Quantity"
    ) {
      headerIndex = i;
      break;
    }
  }

  let totalBrokerage = 0;
  let totalSTT = 0;
  let totalCharges = 0;

  // Scan only the summary rows above the trade data
  for (let i = 0; i < headerIndex; i++) {
    const row = rows[i];
    if (!row || row.length < 2) continue;

    const label = String(row[0] ?? "").trim().toLowerCase();
    const value = cleanPnL(row[1]);

    if (label === "brokerage") {
      totalBrokerage = Math.abs(value);
    } else if (label === "stt") {
      totalSTT = Math.abs(value);
    } else if (label === "total" || label === "total charges") {
      totalCharges = Math.abs(value);
    }
  }

  // If Total wasn't found but individual charges were, approximate
  if (totalCharges === 0 && (totalBrokerage > 0 || totalSTT > 0)) {
    totalCharges = totalBrokerage + totalSTT;
  }

  console.log("Parsed charges:", { totalBrokerage, totalSTT, totalCharges });

  return {
    totalBrokerage: Math.round(totalBrokerage * 100) / 100,
    totalSTT: Math.round(totalSTT * 100) / 100,
    totalCharges: Math.round(totalCharges * 100) / 100,
  };
}
