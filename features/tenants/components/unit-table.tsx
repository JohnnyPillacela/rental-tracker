// features/tenants/components/unit-table.tsx

"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronRightIcon } from "lucide-react";

export const HEAD_CLASS =
    "h-9 px-3 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase";
export const CELL_CLASS = "px-3 py-2.5";

/** Which units are expanded. The first one starts open. */
export function useOpenUnits(units: { id: number }[]) {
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

    return { openUnitIds, toggleUnit };
}

type UnitToggleProps = {
    name: string;
    tenantCount: number;
    open: boolean;
    onToggle: () => void;
};

export function UnitToggle({ name, tenantCount, open, onToggle }: UnitToggleProps) {
    const Chevron = open ? ChevronDownIcon : ChevronRightIcon;
    const occupancyLabel =
        tenantCount === 0
            ? "Vacant"
            : `${tenantCount} ${tenantCount === 1 ? "tenant" : "tenants"}`;

    return (
        <button
            type="button"
            aria-expanded={open}
            onClick={onToggle}
            className="flex items-center gap-2 text-left"
        >
            <Chevron className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="font-medium">{name}</span>
            <span className="text-xs text-muted-foreground">{occupancyLabel}</span>
        </button>
    );
}
