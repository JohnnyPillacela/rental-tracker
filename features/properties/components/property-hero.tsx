// features/properties/components/property-hero.tsx

import type { ReactNode } from "react";
import { Building2Icon, HouseIcon, MapPinIcon, TagIcon } from "lucide-react";
import {
    formatCurrency,
    formatInterestRate,
    getPropertyInitials,
} from "@/features/properties/format";
import { PropertyPhoto } from "@/features/properties/components/property-photo";

type PropertyHeroProps = {
    property: {
        id: number;
        nickname: string;
        street_address: string;
        city: string;
        state: string;
        zip_code: string;
        purchase_price: number | null;
    };
    photoUrl: string | null;
    unitCount: number;
    mortgage: { scheduledPayment: number; interestRate: number | null };
};

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 shrink-0 [&_svg]:size-5">{icon}</span>
            <div className="min-w-0">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-semibold">{value}</dd>
            </div>
        </div>
    );
}

function formatMortgage({ scheduledPayment, interestRate }: PropertyHeroProps["mortgage"]) {
    if (scheduledPayment === 0) return "—";
    const payment = `${formatCurrency(scheduledPayment)}/mo`;
    return interestRate === null ? payment : `${payment} (${formatInterestRate(interestRate)})`;
}

export function PropertyHero({ property, photoUrl, unitCount, mortgage }: PropertyHeroProps) {
    const address = `${property.street_address}, ${property.city}, ${property.state} ${property.zip_code}`;

    return (
        <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <PropertyPhoto
                propertyId={property.id}
                photoUrl={photoUrl}
                alt={`Photo of ${property.nickname}`}
                fallback={getPropertyInitials(property.street_address, property.nickname)}
            />

            <dl className="grid content-center gap-6 rounded-xl border bg-card p-6 sm:grid-cols-2 lg:h-64">                <Stat icon={<MapPinIcon />} label="Address" value={address} />
                <Stat icon={<Building2Icon />} label="Units" value={String(unitCount)} />
                <Stat
                    icon={<TagIcon />}
                    label="Purchase price"
                    value={property.purchase_price === null ? "—" : formatCurrency(property.purchase_price)}
                />
                <Stat icon={<HouseIcon />} label="Mortgage" value={formatMortgage(mortgage)} />
            </dl>
        </div>
    );
}