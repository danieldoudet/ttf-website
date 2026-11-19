import type { Pence } from "./types";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});

const gbpWhole = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

/** £1,234.56 */
export function formatGBP(pence: Pence): string {
  return gbp.format(pence / 100);
}

/** £1,235 — for large KPI numbers where pence are noise. */
export function formatGBPWhole(pence: Pence): string {
  return gbpWhole.format(Math.round(pence / 100));
}

/** Parse "149.99", "£149.99" or "1,200" into pence. Returns null if unparseable. */
export function parsePounds(input: string): Pence | null {
  const cleaned = input.replace(/[£,\s]/g, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.replace("-", "").split(".");
  const pence = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return cleaned.startsWith("-") ? -pence : pence;
}

/**
 * Apply a rate in basis points (1500 = 15%) to an amount in pence, rounding
 * half up to the nearest penny. Integer maths only, so no float drift.
 */
export function applyBps(amount: Pence, bps: number): Pence {
  if (!Number.isInteger(amount) || !Number.isInteger(bps)) {
    throw new Error("applyBps expects integer pence and basis points");
  }
  if (amount <= 0 || bps <= 0) return 0;
  return Math.floor((amount * bps + 5000) / 10000);
}

export function sumPence(values: readonly Pence[]): Pence {
  return values.reduce((a, b) => a + b, 0);
}

