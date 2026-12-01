import { getPriceDecimals, getQtyDecimals } from "./symbol";

/** Format price with proper decimals. */
export function fmtPrice(price: string | number, symbol?: string): string {
  const n = typeof price === "string" ? parseFloat(price) : price;
  if (!Number.isFinite(n)) return "—";
  const d = getPriceDecimals(symbol);
  return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Format quantity */
export function fmtQty(qty: string | number, symbol?: string): string {
  const n = typeof qty === "string" ? parseFloat(qty) : qty;
  if (!Number.isFinite(n)) return "—";
  const d = getQtyDecimals(symbol);
  return n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}

/** Format volume: auto-scale K/M/B */
export function fmtVolume(vol: string | number): string {
  const n = typeof vol === "string" ? parseFloat(vol) : vol;
  if (isNaN(n) || n === 0) return "0";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return n.toFixed(2);
}

/** Format a percentage change. `pct` is already a percent: the gateway converts
 *  the venue's fraction, so guessing from magnitude here would mis-render a
 *  genuine ±0.5% move as ±50%. */
export function fmtPct(pct: string | number): string {
  const n = typeof pct === "string" ? parseFloat(pct) : pct;
  if (!Number.isFinite(n)) return "0.00%";
  return (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
}

/** Sign-prefixed change in the same unit as the input price. */
export function fmtChange(change: string | number, decimals = 2): string {
  const n = typeof change === "string" ? parseFloat(change) : change;
  if (!Number.isFinite(n)) return "0";
  return (n >= 0 ? "+" : "") + n.toFixed(decimals);
}

/** Get base asset from symbol */
export { baseAsset } from "./symbol";

/** Format time HH:MM:SS */
export function fmtTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("en-US", { hour12: false });
}

/** Format timestamp to short date */
export function fmtDate(ts: number): string {
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/** Full local date+time for chart/candle labels (complete and readable). */
export function fmtDateTime(ts: number): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/** Candle time label: include date for slower intervals/context, always complete. */
export function fmtCandleTime(ts: number, timeframe?: string): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "—";
  const tf = String(timeframe ?? "").toLowerCase();
  const showDate = /d|w|m$|h/.test(tf) || true; // always show complete date+time for correctness
  if (showDate) return fmtDateTime(ts);
  return d.toLocaleTimeString("en-US", { hour12: false });
}

/** Flash color for price change direction */
export function priceFlashClass(prev: number, next: number): string {
  if (next > prev) return "flash-green";
  if (next < prev) return "flash-red";
  return "";
}
