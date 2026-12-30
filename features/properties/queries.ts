// features/properties/queries.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import { PHOTO_BUCKET } from "./photo";
import { cache } from "react";

export async function getPropertyUtilityBills(
  propertyId: number,
  month: string,
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("monthly_utility_bills")
    .select(`
        id,
        month,
        amount,
        notes,
        utility_account:utility_accounts!inner (
          id,
          name,
          utility_category:utility_categories!inner (
            code,
            display_name
          ),
          property:properties!inner (
            id,
            nickname
          )
        )
      `)
    .eq("month", month)
    .eq("utility_account.property.id", propertyId)
    .order("id");

  if (error) {
    console.error("Failed to load utility bills:", error.message);
    throw new Error("Utility bills could not be loaded.");
  }

  return data;
}

export type UtilityBill = Awaited<
  ReturnType<typeof getPropertyUtilityBills>
>[number];

export const getProperties = cache(async () => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("properties")
    .select("id, nickname, street_address, city, state, zip_code, status")
    .order("nickname");

  if (error) {
    console.error("Failed to load properties:", error.message);
    throw new Error("Properties could not be loaded.");
  }

  return data;
});

export const getProperty = cache(async (propertyId: number) => {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("properties")
    .select("id, nickname, street_address, city, state, zip_code, purchase_price, status, photo_path")
    .eq("id", propertyId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load property:", error.message);
    throw new Error("Property could not be loaded.");
  }
  return data;
});

export type PropertyListItem = Awaited<ReturnType<typeof getProperties>>[number];

export async function getPropertyMortgagePeriods(propertyId: number) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("mortgage_periods")
    .select(`
        interest_rate,
        start_month,
        end_month,
        scheduled_payment,
        property:properties!inner ( id )
      `)
    .eq("property_id", propertyId);

  if (error) {
    console.error("Failed to load mortgage:", error.message);
    throw new Error("Mortgage could not be loaded.");
  }

  return data;
}

/** Private photo → link that works for one hour. Null shows the street number. */
export async function getPropertyPhotoUrl(photoPath: string | null) {
  if (!photoPath) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrl(photoPath, 60 * 60);

  if (error) {
    console.error("Failed to load property photo:", error.message);
    return null;
  }

  return data.signedUrl;
}