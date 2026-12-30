// features/tenants/components/tenants-by-unit.tsx

"use client";

import { useState } from "react";
import {
    ChevronDownIcon,
    ChevronRightIcon,
    CircleAlertIcon,
    CircleCheckIcon,
    CircleDashedIcon,
    ClockIcon,
    type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/features/properties/format";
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

const COLUMN_COUNT = 7;

const STATUS_BADGE: Record<
    TenancyRentStatus,
    { label: string; className: string; Icon: LucideIcon }
> = {
    paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700", Icon: CircleCheckIcon },
    partial: { label: "Partial", className: "bg-amber-50 text-amber-700", Icon: CircleDashedIcon },
    unpaid: { label: "Unpaid", className: "bg-red-50 text-red-700", Icon: CircleAlertIcon },
    due: { label: "Due", className: "bg-zinc-100 text-zinc-700", Icon: ClockIcon },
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
        return <p className="text-zinc-600">This property has no units yet.</p>;
    }

    return (
        <div className="overflow-hidden rounded-xl border">
            <Table>
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-4">Tenant</TableHead>
                        <TableHead>Room</TableHead>
                        <TableHead>Monthly Rent</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Paid On</TableHead>
                        <TableHead>Method</TableHead>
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

    return (
        <TableBody className="border-b last:border-b-0">
            <TableRow className="bg-muted/40 hover:bg-muted/60">
                <TableCell colSpan={2} className="pl-4">
                    <button
                        type="button"
                        aria-expanded={open}
                        onClick={onToggle}
                        className="flex items-center gap-2 font-semibold text-zinc-900"
                    >
                        <Chevron className="size-4 text-zinc-500" />
                        {unit.name}
                        {tenantCount === 0 ? (
                            <Badge variant="outline">Vacant</Badge>
                        ) : (
                            <Badge className="bg-indigo-50 text-indigo-700">
                                {tenantCount} {tenantCount === 1 ? "tenant" : "tenants"}
                            </Badge>
                        )}
                    </button>
                </TableCell>
                <TableCell colSpan={COLUMN_COUNT - 2} className="font-semibold text-zinc-900">
                    Unit Total: {formatCurrency(total)}
                </TableCell>
            </TableRow>

            {open && tenantCount === 0 ? (
                <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={COLUMN_COUNT} className="pl-12 text-zinc-500">
                        Vacant. No active tenancy this month.
                    </TableCell>
                </TableRow>
            ) : null}

            {open
                ? activeTenancies.map((tenancy) => (
                      <TenancyRow
                          key={tenancy.id}
                          tenancy={tenancy}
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
    month: string;
    today: string;
};

function TenancyRow({ tenancy, month, today }: TenancyRowProps) {
    const { tenant } = tenancy;
    const payments = tenancy.rent_payments.filter(
        (payment) => payment.period_month === month,
    );
    const status = STATUS_BADGE[getTenancyRentStatus(tenancy, payments, month, today)];
    const latestPayment = payments.reduce<RentPayment | null>(
        (latest, payment) =>
            latest === null || payment.paid_on > latest.paid_on ? payment : latest,
        null,
    );
    const initials = `${tenant.first_name[0]}${tenant.last_name[0]}`.toUpperCase();

    return (
        <TableRow>
            <TableCell className="pl-12">
                <div className="flex items-center gap-3">
                    <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700"
                    >
                        {initials}
                    </span>
                    <div className="min-w-0">
                        <p className="font-medium text-zinc-900">
                            {tenant.first_name} {tenant.last_name}
                        </p>
                        <p className="text-xs text-zinc-500">{tenant.email ?? tenant.phone}</p>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                {tenancy.room_label ? (
                    <Badge variant="secondary">{tenancy.room_label}</Badge>
                ) : (
                    <span className="text-zinc-500">Whole unit</span>
                )}
            </TableCell>
            <TableCell>{formatCurrency(tenancy.monthly_rent)}</TableCell>
            <TableCell>{formatDate(getRentDueDate(month, tenancy.rent_due_day))}</TableCell>
            <TableCell>
                <Badge className={cn("gap-1", status.className)}>
                    <status.Icon data-icon="inline-start" />
                    {status.label}
                </Badge>
            </TableCell>
            <TableCell>{latestPayment ? formatDate(latestPayment.paid_on) : "—"}</TableCell>
            <TableCell>
                {latestPayment?.method ? (
                    <Badge variant="outline">{METHOD_LABEL[latestPayment.method]}</Badge>
                ) : (
                    "—"
                )}
            </TableCell>
        </TableRow>
    );
}
