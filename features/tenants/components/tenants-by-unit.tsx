// features/tenants/components/tenants-by-unit.tsx

"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";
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
import { dayAfter, getLeaseLabel } from "@/features/tenants/lease";
import type { UnitTenancy, UnitWithTenancies } from "@/features/tenants/queries";
import {
    getRentDueDate,
    getTenancyRentStatus,
    isTenancyActive,
    unitScheduledTotal,
    type TenancyRentStatus,
} from "@/features/tenants/rent-status";
import type { Database } from "@/lib/supabase/database.types";
import { cn } from "@/lib/utils";

type PaymentMethod = Database["public"]["Enums"]["payment_method"];
type RentPayment = UnitTenancy["rent_payments"][number];

const COLUMN_COUNT = 8;

const HEAD_CLASS =
    "h-9 px-3 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase";
const CELL_CLASS = "px-3 py-2.5";

const STATUS: Record<
    TenancyRentStatus,
    { label: string; dotClassName: string; textClassName: string }
> = {
    paid: {
        label: "Paid",
        dotClassName: "bg-emerald-600",
        textClassName: "text-foreground",
    },
    partial: {
        label: "Partial",
        dotClassName: "bg-amber-500",
        textClassName: "text-foreground",
    },
    unpaid: {
        label: "Unpaid",
        dotClassName: "bg-destructive",
        textClassName: "text-destructive",
    },
    due: {
        label: "Due",
        dotClassName: "bg-muted-foreground/45",
        textClassName: "text-muted-foreground",
    },
};

const METHOD_LABEL: Record<PaymentMethod, string> = {
    cash: "Cash",
    check: "Check",
    zelle: "Zelle",
    other: "Other",
};

type TenantsByUnitProps = {
    units: UnitWithTenancies[];
    month: string;
    today: string;
};

export function TenantsByUnit({ units, month, today }: TenantsByUnitProps) {
    const [openUnitIds, setOpenUnitIds] = useState<Set<number>>(
        () => new Set(units.slice(0, 1).map((unit) => unit.id)),
    );

    function toggleUnit(unitId: number) {
        setOpenUnitIds((current) => {
            const next = new Set(current);
            if (next.has(unitId)) {
                next.delete(unitId);
            } else {
                next.add(unitId);
            }
            return next;
        });
    }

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
                            <TableHead className={cn(HEAD_CLASS, "text-right")}>Monthly rent</TableHead>
                            <TableHead className={HEAD_CLASS}>Due date</TableHead>
                            <TableHead className={HEAD_CLASS}>Status</TableHead>
                            <TableHead className={HEAD_CLASS}>Paid on</TableHead>
                            <TableHead className={HEAD_CLASS}>Method</TableHead>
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
    const Chevron = open ? ChevronDownIcon : ChevronRightIcon;
    const occupancyLabel =
        tenantCount === 0
            ? "Vacant"
            : `${tenantCount} ${tenantCount === 1 ? "tenant" : "tenants"}`;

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
                <TableCell colSpan={2} className={cn(CELL_CLASS, "pl-4")}>
                    <button
                        type="button"
                        aria-expanded={open}
                        onClick={onToggle}
                        className="flex items-center gap-2 text-left"
                    >
                        <Chevron className="size-3.5 shrink-0 text-muted-foreground" />
                        <span className="font-medium">{unit.name}</span>
                        <span className="text-xs text-muted-foreground">{occupancyLabel}</span>
                    </button>
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "financial-value text-right")}>
                    {formatCurrency(total)}
                </TableCell>
                <TableCell colSpan={COLUMN_COUNT - 3} className={cn(CELL_CLASS, "pr-4 text-right")}>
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
    const payments = tenancy.rent_payments.filter(
        (payment) => payment.period_month === month,
    );
    const status = STATUS[getTenancyRentStatus(tenancy, payments, month, today)];
    const latestPayment = payments.reduce<RentPayment | null>(
        (latest, payment) =>
            latest === null || payment.paid_on > latest.paid_on ? payment : latest,
        null,
    );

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
                <p>{tenancy.room_label ?? "Whole unit"}</p>
                <p className="text-xs">{leaseLabel}</p>
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "financial-value text-right")}>
                {formatCurrency(tenancy.monthly_rent)}
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "tabular-nums text-muted-foreground")}>
                {formatDate(getRentDueDate(month, tenancy.rent_due_day))}
            </TableCell>
            <TableCell className={CELL_CLASS}>
                <span className={cn("inline-flex items-center gap-1.5", status.textClassName)}>
                    <span
                        aria-hidden="true"
                        className={cn("size-1.5 shrink-0 rounded-full", status.dotClassName)}
                    />
                    {status.label}
                </span>
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "tabular-nums text-muted-foreground")}>
                {latestPayment ? formatDate(latestPayment.paid_on) : "—"}
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "text-muted-foreground")}>
                {latestPayment?.method ? METHOD_LABEL[latestPayment.method] : "—"}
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
