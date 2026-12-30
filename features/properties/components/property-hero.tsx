// features/properties/components/property-hero.tsx

import type { ReactNode } from "react";
import { Building2Icon, HouseIcon, MapPinIcon, TagIcon } from "lucide-react";
import {
    formatCurrency,
    formatInterestRate,
    getPropertyInitials,
} from "@/features/properties/format";

type PropertyHeroProps = {
    property: {
        nickname: string;
        street_address: string;
        city: string;
        state: string;
        zip_code: string;
        purchase_price: number | null;
        photo_path: string | null;
    };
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

export function PropertyHero({ property, unitCount, mortgage }: PropertyHeroProps) {
    const address = `${property.street_address}, ${property.city}, ${property.state} ${property.zip_code}`;

    return (
        <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
            {/* Replace with <PropertyPhoto /> once upload works */}
            <div className="flex aspect-video items-center justify-center rounded-xl bg-primary text-6xl font-semibold text-primary-foreground">
                {getPropertyInitials(property.street_address, property.nickname)}
            </div>

            <dl className="grid content-center gap-6 rounded-xl border bg-card p-6 sm:grid-cols-2">
                <Stat icon={<MapPinIcon />} label="Address" value={address} />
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