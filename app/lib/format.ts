
export const FORMATS = ["Blu-ray", "4K UHD", "DVD"] as const;

export const AGE_RATINGS = ["G", "PG", "PG-13", "R", "NC-17", "NR"] as const;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(cents: number): string {
  return usd.format(cents / 100);
}

/** "12.99" or "$12" -> 1299. Returns null when the text is not a valid amount. */
export function parseMoneyToCents(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, "");
  if (cleaned === "") return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** "2023-07" -> "07/23" */
export function formatMonth(month: string | null | undefined): string {
  if (!month) return "";
  const [year, mm] = month.split("-");
  return `${mm}/${year.slice(2)}`;
}

/**
 * Accepts "YYYY-MM" (from <input type="month">) or "MM/YY" / "MM/YYYY".
 * Returns "YYYY-MM", "" for empty input, or null when invalid.
 */
export function parseMonth(input: string): string | null {
  const value = input.trim();
  if (value === "") return "";
  let year: number;
  let month: number;
  const iso = value.match(/^(\d{4})-(\d{1,2})$/);
  const slash = value.match(/^(\d{1,2})\/(\d{2}|\d{4})$/);
  if (iso) {
    year = Number(iso[1]);
    month = Number(iso[2]);
  } else if (slash) {
    month = Number(slash[1]);
    year = slash[2].length === 2 ? 2000 + Number(slash[2]) : Number(slash[2]);
  } else {
    return null;
  }
  if (month < 1 || month > 12) return null;
  return `${year}-${String(month).padStart(2, "0")}`;
}
