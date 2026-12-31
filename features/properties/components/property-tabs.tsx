// features/properties/components/property-tabs.tsx

"use client";

import type { ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
    { value: "overview", label: "Overview" },
    { value: "payments", label: "Payments" },
    { value: "utilities", label: "Utilities" },
    { value: "tenants", label: "Tenants" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

const DEFAULT_TAB: TabValue = "overview";

type PropertyTabsProps = Record<TabValue, ReactNode>;

export function PropertyTabs(panels: PropertyTabsProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const tabParam = searchParams.get("tab");
    const activeTab = TABS.find((tab) => tab.value === tabParam)?.value ?? DEFAULT_TAB;

    /** Keeps the tab in the URL without refetching the page. */
    function selectTab(value: TabValue) {
        const params = new URLSearchParams(searchParams.toString());
        if (value === DEFAULT_TAB) {
            params.delete("tab");
        } else {
            params.set("tab", value);
        }
        const query = params.toString();
        window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
    }

    return (
        <Tabs value={activeTab} onValueChange={selectTab}>
            <TabsList variant="line" className="w-full justify-start border-b">
                {TABS.map(({ value, label }) => (
                    <TabsTrigger key={value} value={value} className="flex-none px-2 sm:px-3">
                        {label}
                    </TabsTrigger>
                ))}
            </TabsList>

            {TABS.map(({ value }) => (
                // Stays mounted so expanded units don't collapse when switching tabs.
                <TabsContent key={value} value={value} keepMounted className="min-w-0 pt-6">
                    {panels[value]}
                </TabsContent>
            ))}
        </Tabs>
    );
}
