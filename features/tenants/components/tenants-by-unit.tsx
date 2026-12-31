// features/tenants/components/tenants-by-unit.tsx

"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate, formatMonthLabel } from "@/features/properties/format";
import { AddTenantDialog } from "@/features/tenants/components/add-tenant-dialog";
import { MoveOutMenu } from "@/features/tenants/components/move-out-dialog";
import {
    CELL_CLASS,
    HEAD_CLASS,
    UnitToggle,
    useOpenUnits,
} from "@/features/tenants/components/unit-table";
import { dayAfter, getLeaseLabel } from "@/features/tenants/lease";
import type { UnitTenancy, UnitWithTenancies } from "@/features/tenants/queries";
import { isTenancyActive, unitScheduledTotal } from "@/features/tenants/rent-status";
import { cn } from "@/lib/utils";

const COLUMN_COUNT = 5;

type TenantsByUnitProps = {
    units: UnitWithTenancies[];
    month: string;
    today: string;
};

export function TenantsByUnit({ units, month, today }: TenantsByUnitProps) {
    const { openUnitIds, toggleUnit } = useOpenUnits(units);

    if (units.length === 0) {
        return <p className="text-sm text-muted-foreground">This property has no units yet.</p>;
    }

    return (
        <section>
            <div className="mb-3 flex items-baseline justify-between gap-4">
                <h2 className="text-sm font-medium">Units & tenants</h2>
                <p className="text-xs text-muted-foreground">{formatMonthLabel(month)}</p>
            </div>

            <div className="overflow-hidden rounded-lg border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow className="border-b bg-muted/40 hover:bg-muted/40">
                            <TableHead className={cn(HEAD_CLASS, "pl-4")}>Tenant</TableHead>
                            <TableHead className={HEAD_CLASS}>Room</TableHead>
                            <TableHead className={HEAD_CLASS}>Lease</TableHead>
                            <TableHead className={cn(HEAD_CLASS, "text-right")}>Monthly rent</TableHead>
                            <TableHead className={cn(HEAD_CLASS, "w-0 pr-4")}>
                                <span className="sr-only">Options</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    {units.map((unit) => (
                        <UnitGroup
                            key={unit.id}
                            unit={unit}
                            month={month}
                            today={today}
                            open={openUnitIds.has(unit.id)}
                            onToggle={() => toggleUnit(unit.id)}
                        />
                    ))}
                </Table>
            </div>
        </section>
    );
}

type UnitGroupProps = {
    unit: UnitWithTenancies;
    month: string;
    today: string;
    open: boolean;
    onToggle: () => void;
};

function UnitGroup({ unit, month, today, open, onToggle }: UnitGroupProps) {
    const activeTenancies = unit.tenancies.filter((tenancy) =>
        isTenancyActive(tenancy, month),
    );
    const total = unitScheduledTotal(activeTenancies, month);
    const tenantCount = activeTenancies.length;

    // Availability looks at every loaded lease, including ones that start later.
    const wholeLeases = unit.tenancies.filter((t) => t.room_label === null);
    const roomLeases = unit.tenancies.filter((t) => t.room_label !== null);

    // A whole-apartment lease with no move-out date leaves nothing to rent.
    const openWholeLease = wholeLeases.find((t) => t.end_date === null);

    const takenRooms = roomLeases
        .filter((t) => t.end_date === null)
        .flatMap((t) => t.room_label ?? []);

    const lastWholeEndDate = wholeLeases
        .flatMap((t) => t.end_date ?? [])
        .sort()
        .at(-1);
    const defaultStartDate = lastWholeEndDate ? dayAfter(lastWholeEndDate) : month;

    // First free day of each room whose tenant is moving out.
    const roomStartDates: Record<string, string> = {};
    for (const { room_label, end_date } of roomLeases) {
        if (room_label === null || end_date === null) continue;
        const freeFrom = dayAfter(end_date);
        const current = roomStartDates[room_label] ?? defaultStartDate;
        roomStartDates[room_label] = freeFrom > current ? freeFrom : current;
    }

    return (
        <TableBody className="border-b last:border-b-0">
            <TableRow className="bg-muted/25 hover:bg-muted/45">
                <TableCell colSpan={3} className={cn(CELL_CLASS, "pl-4")}>
                    <UnitToggle
                        name={unit.name}
                        tenantCount={tenantCount}
                        open={open}
                        onToggle={onToggle}
                    />
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "financial-value text-right")}>
                    {formatCurrency(total)}
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "pr-4 text-right")}>
                    {openWholeLease ? (
                        <span className="text-xs text-muted-foreground">
                            {isTenancyActive(openWholeLease, month)
                                ? "Rented as a whole apartment"
                                : `Rented from ${formatDate(openWholeLease.start_date)}`}
                        </span>
                    ) : (
                        <AddTenantDialog
                            unitId={unit.id}
                            unitName={unit.name}
                            takenRooms={takenRooms}
                            roomStartDates={roomStartDates}
                            defaultByRoom={roomLeases.length > 0}
                            defaultStartDate={defaultStartDate}
                        />
                    )}
                </TableCell>
            </TableRow>

            {open && tenantCount === 0 ? (
                <TableRow className="hover:bg-transparent">
                    <TableCell
                        colSpan={COLUMN_COUNT}
                        className={cn(CELL_CLASS, "pl-10 text-muted-foreground")}
                    >
                        No active tenancy this month.
                    </TableCell>
                </TableRow>
            ) : null}

            {open
                ? activeTenancies.map((tenancy) => (
                      <TenancyRow
                          key={tenancy.id}
                          tenancy={tenancy}
                          unitName={unit.name}
                          staysOnFloor={unit.tenancies.some(
                              (other) =>
                                  other.tenant.id === tenancy.tenant.id &&
                                  other.start_date > tenancy.start_date,
                          )}
                          month={month}
                          today={today}
                      />
                  ))
                : null}
        </TableBody>
    );
}

type TenancyRowProps = {
    tenancy: UnitTenancy;
    unitName: string;
    /** They have a later lease on this floor, e.g. after a rent change. */
    staysOnFloor: boolean;
    month: string;
    today: string;
};

function TenancyRow({ tenancy, unitName, staysOnFloor, month, today }: TenancyRowProps) {
    const { tenant } = tenancy;
    const leaseLabel =
        tenancy.end_date !== null && !staysOnFloor
            ? `Moves out ${formatDate(tenancy.end_date)}`
            : getLeaseLabel(tenancy.lease_end_date, month);

    return (
        <TableRow className="hover:bg-muted/30">
            <TableCell className={cn(CELL_CLASS, "pl-10")}>
                <div className="min-w-0">
                    <p className="font-medium">
                        {tenant.first_name} {tenant.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {tenant.email ?? tenant.phone ?? "—"}
                    </p>
                </div>
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "text-muted-foreground")}>
                {tenancy.room_label ?? "Whole unit"}
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "text-muted-foreground")}>{leaseLabel}</TableCell>
            <TableCell className={cn(CELL_CLASS, "financial-value text-right")}>
                {formatCurrency(tenancy.monthly_rent)}
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "pr-4 text-right")}>
                {staysOnFloor ? null : (
                    <MoveOutMenu
                        tenancyId={tenancy.id}
                        tenantName={`${tenant.first_name} ${tenant.last_name}`}
                        placeName={tenancy.room_label ?? unitName}
                        startDate={tenancy.start_date}
                        leaseEndDate={tenancy.lease_end_date}
                        moveOutDate={tenancy.end_date}
                        today={today}
                    />
                )}
            </TableCell>
        </TableRow>
    );
}
