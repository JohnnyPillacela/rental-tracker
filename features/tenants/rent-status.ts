// features/tenants/rent-status.ts

import { shiftMonth } from "@/features/properties/month";

export type TenancyRentStatus = "paid" | "partial" | "unpaid" | "due";

type TenancyPeriod = {
  start_date: string;
  end_date: string | null;
};

type TenancyRent = TenancyPeriod & {
  monthly_rent: number;
  rent_due_day: number;
};

type RentPayment = {
  amount: number;
  period_month: string;
};

/** Dates are YYYY-MM-DD strings; month is YYYY-MM-01. end_date is inclusive. */
export function isTenancyActive(tenancy: TenancyPeriod, month: string): boolean {
  const nextMonth = shiftMonth(month, 1);

  if (tenancy.start_date >= nextMonth) return false;
  if (tenancy.end_date !== null && tenancy.end_date < month) return false;
  return true;
}

function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function getRentDueDate(month: string, rentDueDay: number): string {
  return `${month.slice(0, 8)}${String(rentDueDay).padStart(2, "0")}`;
}

/** today is YYYY-MM-DD. Unpaid only once the due day has passed. */
export function getTenancyRentStatus(
  tenancy: TenancyRent,
  payments: RentPayment[],
  month: string,
  today: string,
): TenancyRentStatus {
  const owedCents = toCents(tenancy.monthly_rent);
  const paidCents = payments
    .filter((payment) => payment.period_month === month)
    .reduce((total, payment) => total + toCents(payment.amount), 0);

  if (paidCents >= owedCents) return "paid";
  if (paidCents > 0) return "partial";
  if (today > getRentDueDate(month, tenancy.rent_due_day)) return "unpaid";
  return "due";
}

export function unitScheduledTotal(
  tenancies: (TenancyPeriod & { monthly_rent: number })[],
  month: string,
): number {
  const totalCents = tenancies
    .filter((tenancy) => isTenancyActive(tenancy, month))
    .reduce((total, tenancy) => total + toCents(tenancy.monthly_rent), 0);

  return totalCents / 100;
}
