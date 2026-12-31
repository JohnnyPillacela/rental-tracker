// features/properties/components/property-overview.tsx

import { Metric, MetricGroup } from "@/features/properties/components/summary-cards";
import { formatCurrency, formatMonthLabel } from "@/features/properties/format";
import type { UtilityBill } from "@/features/properties/queries";
import type { UnitWithTenancies } from "@/features/tenants/queries";
import { getRentTotals, isTenancyActive } from "@/features/tenants/rent-status";

type PropertyOverviewProps = {
    units: UnitWithTenancies[];
    utilityBills: UtilityBill[];
    month: string;
};

export function PropertyOverview({ units, utilityBills, month }: PropertyOverviewProps) {
    const activeTenancies = units
        .flatMap((unit) => unit.tenancies)
        .filter((tenancy) => isTenancyActive(tenancy, month));
    const rent = getRentTotals(activeTenancies, month);
    const utilityTotal = utilityBills.reduce((total, bill) => total + bill.amount, 0);

    // A tenant can have two leases in one month, e.g. after a rent change.
    const tenantCount = new Set(activeTenancies.map((tenancy) => tenancy.tenant.id)).size;
    const occupiedCount = units.filter((unit) =>
        unit.tenancies.some((tenancy) => isTenancyActive(tenancy, month)),
    ).length;

    return (
        <section>
            <div className="mb-3 flex items-baseline justify-between gap-4">
                <h2 className="text-sm font-medium">This month</h2>
                <p className="text-xs text-muted-foreground">{formatMonthLabel(month)}</p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                <MetricGroup title="Payments">
                    <Metric label="Expected" value={formatCurrency(rent.expected)} />
                    <Metric label="Collected" value={formatCurrency(rent.collected)} />
                    <Metric label="Still owed" value={formatCurrency(rent.owed)} />
                </MetricGroup>

                <MetricGroup title="Utilities">
                    <Metric label="Total" value={formatCurrency(utilityTotal)} />
                    <Metric label="Bills" value={String(utilityBills.length)} />
                </MetricGroup>

                <MetricGroup title="Tenants">
                    <Metric label="Active tenants" value={String(tenantCount)} />
                    <Metric label="Units occupied" value={`${occupiedCount} of ${units.length}`} />
                </MetricGroup>
            </div>
        </section>
    );
}
