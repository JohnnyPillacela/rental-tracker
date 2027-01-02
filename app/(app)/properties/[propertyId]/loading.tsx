// app/(app)/properties/[propertyId]/loading.tsx

import { Skeleton } from "@/components/ui/skeleton";

export default function PropertyLoading() {
    return (
        <div
            role="status"
            aria-label="Loading property"
            className="mx-auto w-full min-w-0 max-w-5xl px-6 py-10"
        >
            <div className="py-2">
                <Skeleton className="h-12 w-72 max-w-full" />
            </div>

            <div className="grid gap-4 py-2 lg:grid-cols-[18rem_1fr]">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
            </div>

            <div className="py-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="mt-6 h-64 w-full rounded-lg" />
            </div>
        </div>
    );
}