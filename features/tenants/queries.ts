// features/tenants/queries.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

/**
 * Loads payments from firstMonth through lastMonth (one month by default).
 * Includes upcoming tenancies, so rooms booked for later don't look free.
 */
export const getPropertyTenancies = cache(async (
  propertyId: number,
  firstMonth: string,
  lastMonth: string = firstMonth,
) => {
  const supabase = await createClient();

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
    .or(`end_date.is.null,end_date.gte.${firstMonth}`, {
      referencedTable: "tenancies",
    })
    .gte("tenancies.rent_payments.period_month", firstMonth)
    .lte("tenancies.rent_payments.period_month", lastMonth)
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

/** First day (YYYY-MM-DD) of the property's oldest lease. Null if it has none. */
export async function getEarliestLeaseStart(propertyId: number): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("tenancies")
    .select("start_date, units!inner ( property_id )")
    .eq("units.property_id", propertyId)
    .order("start_date")
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("Failed to load earliest lease:", error.message);
    throw new Error("Earliest lease could not be loaded.");
  }

  return data?.start_date ?? null;
}