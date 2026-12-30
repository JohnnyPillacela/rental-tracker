// app/(app)/properties/[propertyId]/page.tsx

import { notFound } from "next/navigation";
import { getProperty, getPropertyMortgagePeriods, getPropertyPhotoUrl } from "@/features/properties/queries";
import { getMortgageForProperty } from "@/features/properties/summary";
import { PropertyHero } from "@/features/properties/components/property-hero";
import { requireUser } from "@/lib/supabase/server";
import { DeletePropertyDialog } from "@/features/properties/components/delete-property-form";
import { TenantsByUnit } from "@/features/tenants/components/tenants-by-unit";
import { DEFAULT_DASHBOARD_MONTH } from "@/features/properties/month";
import { format } from "date-fns";
import { getPropertyTenancies } from "@/features/tenants/queries";

type PropertyPageProps = {
    params: Promise<{
        propertyId: string;
    }>;
};

export default async function PropertyPage({
    params,
}: PropertyPageProps) {
    await requireUser();

    const { propertyId: propertyIdParam } = await params;
    const propertyId = Number(propertyIdParam);

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
        notFound();
    }

    const property = await getProperty(propertyId);
    if (!property) {
        notFound();
    }

    const month = DEFAULT_DASHBOARD_MONTH;
    // Today may be different in vercel server environment because it's not timezone aware
    const today = format(new Date(), "yyyy-MM-dd");
    const [units, mortgagePeriods, photoUrl] = await Promise.all([
        getPropertyTenancies(propertyId, month),
        getPropertyMortgagePeriods(propertyId),
        getPropertyPhotoUrl(property.photo_path),
    ]);
    const mortgage = getMortgageForProperty(mortgagePeriods, month, propertyId);

    return (
        <div className="mx-auto w-full min-w-0 max-w-5xl px-6 py-10">
            <section className="py-2">
                <h1 className="text-5xl font-semibold tracking-tight">{property.nickname}</h1>
            </section>

            <section className="py-2">
                <PropertyHero property={property} photoUrl={photoUrl} unitCount={units.length} mortgage={mortgage} />
            </section>

            <section className="py-2">
                <TenantsByUnit units={units} month={month} today={today} />
            </section>

            <section className="py-2">
                <DeletePropertyDialog propertyId={`${propertyId}`} />
            </section>
        </div>
    );
}