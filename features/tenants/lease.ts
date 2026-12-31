// features/tenants/lease.ts

import { addDays, format, parseISO } from "date-fns";
import { formatDate } from "@/features/properties/format";

/** Both dates are YYYY-MM-DD. */
export function dayAfter(date: string): string {
    return format(addDays(parseISO(date), 1), "yyyy-MM-dd");
}

/**
 * leaseEndDate is YYYY-MM-DD, or null for month-to-month.
 * month is YYYY-MM-01, the month on screen.
 */
export function getLeaseLabel(leaseEndDate: string | null, month: string): string {
    if (leaseEndDate === null || leaseEndDate < month) return "Month-to-month";
    return `Lease ends ${formatDate(leaseEndDate)}`;
}
