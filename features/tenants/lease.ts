// features/tenants/lease.ts

import { formatDate } from "@/features/properties/format";

/**
 * leaseEndDate is YYYY-MM-DD, or null for month-to-month.
 * month is YYYY-MM-01, the month on screen.
 */
export function getLeaseLabel(leaseEndDate: string | null, month: string): string {
    if (leaseEndDate === null || leaseEndDate < month) return "Month-to-month";
    return `Lease ends ${formatDate(leaseEndDate)}`;
}
