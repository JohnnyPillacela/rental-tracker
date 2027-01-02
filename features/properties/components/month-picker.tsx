// features/properties/components/month-picker.tsx

"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatMonthLabel } from "@/features/properties/format";
import { shiftMonth, type MonthRange } from "@/features/properties/month";

function getYear(month: string): number {
    return Number(month.slice(0, 4));
}

/** All 12 months of a year as YYYY-MM-01. */
function getMonthsOfYear(year: number): string[] {
    return Array.from(
        { length: 12 },
        (_, index) => `${year}-${String(index + 1).padStart(2, "0")}-01`,
    );
}

type MonthPickerProps = {
    /** Selected month. All months are YYYY-MM-01. */
    month: string;
    range: MonthRange;
    currentMonth: string;
    onMonthChange: (month: string) => void;
};

export function MonthPicker({ month, range, currentMonth, onMonthChange }: MonthPickerProps) {
    const [open, setOpen] = useState(false);
    const [viewYear, setViewYear] = useState(() => getYear(month));

    function selectMonth(nextMonth: string) {
        setOpen(false);
        onMonthChange(nextMonth);
    }

    function handleOpenChange(nextOpen: boolean) {
        if (nextOpen) setViewYear(getYear(month));
        setOpen(nextOpen);
    }

    return (
        <ButtonGroup aria-label="Month">
            <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Previous month"
                disabled={month <= range.min}
                onClick={() => selectMonth(shiftMonth(month, -1))}
            >
                <ChevronLeftIcon />
            </Button>

            <Popover open={open} onOpenChange={handleOpenChange}>
                <PopoverTrigger
                    render={
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-36 justify-between tabular-nums"
                        />
                    }
                    aria-label={`Choose month, ${formatMonthLabel(month)}`}
                >
                    {formatMonthLabel(month)}
                    <ChevronDownIcon className="text-muted-foreground" />
                </PopoverTrigger>

                <PopoverContent align="end" className="w-60" aria-label="Choose a month">
                    <div className="flex items-center justify-between">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Previous year"
                            disabled={viewYear <= getYear(range.min)}
                            onClick={() => setViewYear(viewYear - 1)}
                        >
                            <ChevronLeftIcon />
                        </Button>
                        <p aria-live="polite" className="font-medium tabular-nums">
                            {viewYear}
                        </p>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Next year"
                            disabled={viewYear >= getYear(range.max)}
                            onClick={() => setViewYear(viewYear + 1)}
                        >
                            <ChevronRightIcon />
                        </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-1">
                        {getMonthsOfYear(viewYear).map((option) => {
                            const selected = option === month;
                            const isCurrent = option === currentMonth;

                            return (
                                <Button
                                    key={option}
                                    type="button"
                                    size="sm"
                                    variant={
                                        selected ? "default" : isCurrent ? "outline" : "ghost"
                                    }
                                    aria-label={formatMonthLabel(option)}
                                    aria-pressed={selected}
                                    aria-current={isCurrent ? "date" : undefined}
                                    disabled={option < range.min || option > range.max}
                                    onClick={() => selectMonth(option)}
                                >
                                    {format(parseISO(option), "MMM")}
                                </Button>
                            );
                        })}
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="w-full"
                        onClick={() => selectMonth(currentMonth)}
                    >
                        This month
                    </Button>
                </PopoverContent>
            </Popover>

            <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Next month"
                disabled={month >= range.max}
                onClick={() => selectMonth(shiftMonth(month, 1))}
            >
                <ChevronRightIcon />
            </Button>
        </ButtonGroup>
    );
}