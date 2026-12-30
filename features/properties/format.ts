// features/properties/format.ts

import { format, parseISO } from "date-fns";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatMonthLabel(month: string): string {
  return format(parseISO(month), "MMMM yyyy");
}

export function formatDate(date: string): string {
  return format(parseISO(date), "MMM d, yyyy");
}

export function formatInterestRate(interestRate: number | null): string {
  if (interestRate === null) return "—";
  return `${interestRate}%`;
}

/** "517 Adams Ave" → "517". Falls back to the nickname's first letter. */
export function getPropertyInitials(streetAddress: string, nickname: string): string {
  const match = streetAddress.trim().match(/^\d+(-\d+)?[A-Za-z]?\b/);
  return match?.[0] ?? nickname.trim().charAt(0).toUpperCase();
}
