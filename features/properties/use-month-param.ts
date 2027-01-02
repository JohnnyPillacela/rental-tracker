// features/properties/use-month-param.ts

"use client";

import { useSearchParams } from "next/navigation";
import { resolveMonthParam, type MonthRange } from "@/features/properties/month";

/** Keeps a month in the URL without refetching the page. Use one param per tab. */
export function useMonthParam(param: string, range: MonthRange, currentMonth: string) {
    const searchParams = useSearchParams();
    const month = resolveMonthParam(
        searchParams.get(param) ?? undefined,
        range,
        currentMonth,
    );

    function setMonth(nextMonth: string) {
        const { pathname, search } = window.location;
        const params = new URLSearchParams(search);
        if (nextMonth === currentMonth) {
            params.delete(param);
        } else {
            params.set(param, nextMonth.slice(0, 7));
        }
        const query = params.toString();
        window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    }

    return [month, setMonth] as const;
}