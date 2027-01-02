// features/properties/month.ts

import { addMonths, format, isValid, parse } from "date-fns";

// Still used by the tabs that don't have a month picker yet.
export const DEFAULT_DASHBOARD_MONTH = "2026-02-01";

/** How far past the current month a picker can go. */
export const MAX_MONTHS_AHEAD = 3;

/** First and last selectable months, both inclusive, as YYYY-MM-01. */
export type MonthRange = {
  min: string;
  max: string;
};

const MONTH_PARAM_RE = /^\d{4}-\d{2}(-01)?$/;

function parseMonthDate(month: string) {
  return parse(month, "yyyy-MM-dd", new Date());
}

/** YYYY-MM-DD → YYYY-MM-01. */
export function toMonth(date: string): string {
  return `${date.slice(0, 7)}-01`;
}

/** Shift by whole months; always returns YYYY-MM-01. */
export function shiftMonth(month: string, delta: number): string {
  return format(addMonths(parseMonthDate(month), delta), "yyyy-MM-dd");
}

/**
 * From the month of the earliest record to MAX_MONTHS_AHEAD past the current
 * month. Starts at the current month if there are no earlier records.
 */
export function getMonthRange(
  earliestDate: string | null,
  currentMonth: string,
): MonthRange {
  const earliestMonth = earliestDate ? toMonth(earliestDate) : currentMonth;

  return {
    min: earliestMonth < currentMonth ? earliestMonth : currentMonth,
    max: shiftMonth(currentMonth, MAX_MONTHS_AHEAD),
  };
}

/**
 * Reads a month from the URL (YYYY-MM or YYYY-MM-01). Missing or invalid values
 * return the fallback; valid months outside the range move to the nearest end.
 */
export function resolveMonthParam(
  value: string | string[] | undefined,
  range: MonthRange,
  fallback: string,
): string {
  if (typeof value !== "string" || !MONTH_PARAM_RE.test(value)) return fallback;

  const month = toMonth(value);
  if (!isValid(parseMonthDate(month))) return fallback;

  if (month < range.min) return range.min;
  if (month > range.max) return range.max;
  return month;
}