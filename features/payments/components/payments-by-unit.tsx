// features/payments/components/payments-by-unit.tsx

"use client";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { MonthPicker } from "@/features/properties/components/month-picker";
import { formatCurrency, formatDate } from "@/features/properties/format";
import type { MonthRange } from "@/features/properties/month";
import { useMonthParam } from "@/features/properties/use-month-param";
import {
    CELL_CLASS,
    HEAD_CLASS,
    UnitToggle,
    useOpenUnits,
} from "@/features/tenants/components/unit-table";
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
type PaymentsByUnitProps = {
    units: UnitWithTenancies[];
    today: string;
    range: MonthRange;
    currentMonth: string;
};

/** Payments only. Adding and moving out tenants belongs in the Tenants tab. */
export function PaymentsByUnit({ units, today, range, currentMonth }: PaymentsByUnitProps) {
    const [month, setMonth] = useMonthParam("paymentsMonth", range, currentMonth);
    const { openUnitIds, toggleUnit } = useOpenUnits(units);

    if (units.length === 0) {
        return <p className="text-sm text-muted-foreground">This property has no units yet.</p>;
    }

    return (
        <section>
            <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="text-sm font-medium">Rent payments</h2>
                <MonthPicker
                    month={month}
                    range={range}
                    currentMonth={currentMonth}
                    onMonthChange={setMonth}
                />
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
                            <TableHead className={cn(HEAD_CLASS, "pr-4")}>Method</TableHead>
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

    return (
        <TableBody className="border-b last:border-b-0">
            <TableRow className="bg-muted/25 hover:bg-muted/45">
                <TableCell colSpan={2} className={cn(CELL_CLASS, "pl-4")}>
                    <UnitToggle
                        name={unit.name}
                        tenantCount={activeTenancies.length}
                        open={open}
                        onToggle={onToggle}
                    />
                </TableCell>
                <TableCell className={cn(CELL_CLASS, "financial-value text-right")}>
                    {formatCurrency(unitScheduledTotal(activeTenancies, month))}
                </TableCell>
                <TableCell colSpan={COLUMN_COUNT - 3} />
            </TableRow>

            {open && activeTenancies.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                    <TableCell
                        colSpan={COLUMN_COUNT}
                        className={cn(CELL_CLASS, "pl-10 text-muted-foreground")}
                    >
                        No tenants this month.
                    </TableCell>
                </TableRow>
            ) : null}

            {open
                ? activeTenancies.map((tenancy) => (
                      <PaymentRow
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

type PaymentRowProps = {
    tenancy: UnitTenancy;
    month: string;
    today: string;
};

function PaymentRow({ tenancy, month, today }: PaymentRowProps) {
    const { tenant } = tenancy;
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
            <TableCell className={cn(CELL_CLASS, "pl-10 font-medium")}>
                {tenant.first_name} {tenant.last_name}
            </TableCell>
            <TableCell className={cn(CELL_CLASS, "text-muted-foreground")}>
                {tenancy.room_label ?? "Whole unit"}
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
            <TableCell className={cn(CELL_CLASS, "pr-4 text-muted-foreground")}>
                {latestPayment?.method ? METHOD_LABEL[latestPayment.method] : "—"}
            </TableCell>
        </TableRow>
    );
}
