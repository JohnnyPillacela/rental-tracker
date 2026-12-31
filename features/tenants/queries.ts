// features/tenants/queries.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import { cache } from "react";
import { shiftMonth } from "@/features/properties/month";

export const getPropertyTenancies = cache(async (propertyId: number, month: string) => {
    const supabase = await createClient();
    const nextMonth = shiftMonth(month, 1);

    const { data, error } = await supabase
        .from("units")
        .select(`
        id,
        name,
        display_order,
        tenancies (
          id,
          room_label,
          monthly_rent,
          rent_due_day,
          start_date,
          end_date,
          lease_end_date,
          tenant:tenants!inner (
            id,
            first_name,
            last_name,
            email,
            phone
          ),
          rent_payments (
            id,
            amount,
            paid_on,
            method,
            period_month
          )
        )
      `)
        .eq("property_id", propertyId)
        .lt("tenancies.start_date", nextMonth)
        .or(`end_date.is.null,end_date.gte.${month}`, {
            referencedTable: "tenancies",
        })
        .eq("tenancies.rent_payments.period_month", month)
        .order("display_order")
        .order("id");

    if (error) {
        console.error("Failed to load tenancies:", error.message);
        throw new Error("Tenancies could not be loaded.");
    }

    return data;
});

export type UnitWithTenancies = Awaited<
    ReturnType<typeof getPropertyTenancies>
>[number];

export type UnitTenancy = UnitWithTenancies["tenancies"][number];