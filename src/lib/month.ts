/**
 * Month helpers. The app talks about months as "YYYY-MM" keys; the database stores the first day
 * of the month as a date ("YYYY-MM-01").
 */

export type MonthKey = `${number}-${number}`;

/** Crystal Group operates in India, so "this month" follows India time. */
export const APP_TIME_ZONE = "Asia/Kolkata";

const MONTH_KEY_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const MONTH_DATE_RE = /^(\d{4}-(0[1-9]|1[0-2]))-01$/;

export function isMonthKey(value: string): value is MonthKey {
  return MONTH_KEY_RE.test(value);
}

/** "2026-12" → "2026-12-01" */
export function monthKeyToDate(month: MonthKey): string {
  if (!isMonthKey(month)) throw new Error(`Invalid month key: ${month}`);
  return `${month}-01`;
}

/** "2026-12-01" → "2026-12" */
export function dateToMonthKey(date: string): MonthKey {
  const match = MONTH_DATE_RE.exec(date);
  if (!match) throw new Error(`Invalid month date: ${date}`);
  return match[1] as MonthKey;
}

/** The current month in the app's time zone. */
export function currentMonthKey(
  now: Date = new Date(),
  timeZone: string = APP_TIME_ZONE,
): MonthKey {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit" })
    .formatToParts(now)
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  return `${parts.year}-${parts.month}` as MonthKey;
}

/** Shift a month key by a number of months (negative goes back). */
export function addMonths(month: MonthKey, delta: number): MonthKey {
  const [year, m] = month.split("-").map(Number);
  const index = year * 12 + (m - 1) + delta;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;
  return `${nextYear}-${String(nextMonth).padStart(2, "0")}` as MonthKey;
}

/** "2026-12" → "December 2026" (or "Dec 2026" with style "short"). */
export function formatMonth(month: MonthKey, style: "long" | "short" = "long"): string {
  const [year, m] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-IN", {
    month: style,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, m - 1, 1)));
}
