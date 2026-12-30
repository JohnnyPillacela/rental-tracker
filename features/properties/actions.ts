// features/properties/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { createClient, getUserResult } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PHOTO_BUCKET } from "./photo";

export type UpdateUtilityBillState =
    | { ok: true }
    | { ok: false; error: string }
    | null;

export type AddPropertyState =
    | { ok: true }
    | { ok: false; error: string }
    | null;

export type DeletePropertyState =
    | { ok: true }
    | { ok: false; error: string }
    | null;

type UtilityBillUpdate = {
    id: number;
    amount: number;
}

function parseUtilityBillUpdates(
    formData: FormData,
): UtilityBillUpdate[] | { error: string } {
    const ids = formData.getAll("id");

    if (ids.length === 0) {
        return { error: "No utility bills to save." };
    }

    const updates: UtilityBillUpdate[] = [];

    for (const idRaw of ids) {
        const id = typeof idRaw === "string" ? Number(idRaw) : NaN;
        const amountRaw = formData.get(`amount_${idRaw}`);
        const amount =
            typeof amountRaw === "string" ? Number(amountRaw) : NaN;

        if (!Number.isFinite(id) || id <= 0) {
            return { error: "Invalid utility bill." };
        }

        if (!Number.isFinite(amount) || amount < 0) {
            return { error: "Amount must be zero or greater." };
        }

        updates.push({ id, amount });
    }

    return updates;
}

export async function updateUtilityBills(
    _prev: UpdateUtilityBillState,
    formData: FormData,
): Promise<UpdateUtilityBillState> {
    const parsed = parseUtilityBillUpdates(formData);

    if ("error" in parsed) {
        return { ok: false, error: parsed.error };
    }

    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { ok: false, error: "You must be signed in." };
    }

    for (const { id, amount } of parsed) {
        const { error } = await supabase
            .from("monthly_utility_bills")
            .update({ amount })
            .eq("id", id);

        if (error) {
            console.error("Failed to update utility bill:", error.message);
            return { ok: false, error: "Could not save utility bills." };
        }
    }

    revalidatePath("/properties/[propertyId]", "page");
    return { ok: true };
}

export async function addProperty(
    _prev: AddPropertyState,
    formData: FormData,): Promise<AddPropertyState> {
    const nickname = formData.get("nickname")?.toString().trim() ?? "";
    const street_address = formData.get("address")?.toString().trim() ?? "";
    const city = formData.get("city")?.toString().trim() ?? "";
    const state = formData.get("state")?.toString().trim() ?? "";
    const zip_code = formData.get("zip")?.toString().trim() ?? "";
    const unitCount = Number(formData.get("unit_count"));

    if (!nickname || !street_address || !city || !state || !zip_code) {
        return { ok: false, error: "All address fields are required." };
    }
    if (!Number.isInteger(unitCount) || unitCount < 1 || unitCount > 10) {
        return { ok: false, error: "Enter between 1 and 10 apartments." };
    }

    const userResult = await getUserResult();

    if (!userResult.ok) {
        return { ok: false, error: "Service temporarily unavailable. Try again." };
    }
    if (!userResult.data) {
        return { ok: false, error: "You must be signed in." };
    }

    const supabase = await createClient();
    const { data: property, error: propertyError } = await supabase
        .from("properties")
        .insert({
            nickname,
            street_address,
            city,
            state,
            zip_code,
        })
        .select("id")
        .single();

    if (propertyError) {
        console.error("Failed to add property:", propertyError.message);
        return { ok: false, error: "Could not add property." };
    }

    const { error: unitsError } = await supabase.from("units").insert(
        Array.from({ length: unitCount }, (_, i) => ({
            property_id: property.id,
            name: `Unit ${i + 1}`,
            display_order: i + 1,
        })),
    );

    if (unitsError) {
        console.error("Failed to add units:", unitsError.message);
        await supabase.from("properties").delete().eq("id", property.id);
        return { ok: false, error: "Could not add property." };
    }

    revalidatePath("/dashboard", "layout");
    redirect(`/properties/${property.id}`);
}

export async function deleteProperty(
    _prev: DeletePropertyState,
    formData: FormData
): Promise<DeletePropertyState> {
    const address = formData.get("address")?.toString().trim() ?? "";
    const property_id = formData.get("property_id")?.toString().trim() ?? "";
    //Temp
    const verify_id = formData.get("verify_id")?.toString().trimStart() ?? "";

    const id = Number(property_id);
    const toVerify = Number(verify_id);
    
    const supabase = await createClient();

    if (toVerify !== id) {
        return {
            ok: false,
            error: `Verification ID did not match`
        };
    }

    const { data: property, error: propertyError } = await supabase
        .from("properties")
        .delete()
        .eq("id", id)
        .select("photo_path")
        .maybeSingle();

    if (propertyError) {
        console.error("Failed to delete property:", propertyError.message);
        return { ok: false, error: "Could not delete property."};
    }

    if (property?.photo_path) {
        const { error: photoError } = await supabase.storage
            .from(PHOTO_BUCKET)
            .remove([property.photo_path]);
        if (photoError) console.error("Failed to delete photo:", photoError.message);
    }

    revalidatePath(`/properties/${id}`, "layout");
    redirect("/dashboard");
}

type PhotoResult = { ok: true } | { ok: false; error: string };

/** Confirms the user owns the property and builds its photo path. */
async function getPhotoContext(propertyId: number) {
    const userResult = await getUserResult();

    if (!userResult.ok) {
        return { ok: false as const, error: "Service temporarily unavailable. Try again." };
    }
    if (!userResult.data) {
        return { ok: false as const, error: "You must be signed in." };
    }

    const userId = userResult.data.id;
    const supabase = await createClient();
    const { data: property, error } = await supabase
        .from("properties")
        .select("id")
        .eq("id", propertyId)
        .eq("user_id", userId)
        .maybeSingle();

    if (error) {
        console.error("Failed to check property:", error.message);
        return { ok: false as const, error: "Could not load property." };
    }
    if (!property) {
        return { ok: false as const, error: "Property not found." };
    }

    return { ok: true as const, supabase, path: `${userId}/${property.id}/cover` };
}

/** Step 1: hand the browser a temporary upload pass. */
export async function createPropertyPhotoUpload(
    propertyId: number,
): Promise<{ ok: true; path: string; token: string } | { ok: false; error: string }> {
    const context = await getPhotoContext(propertyId);
    if (!context.ok) return context;

    const { data, error } = await context.supabase.storage
        .from(PHOTO_BUCKET)
        .createSignedUploadUrl(context.path, { upsert: true });

    if (error) {
        console.error("Failed to create photo upload:", error.message);
        return { ok: false, error: "Could not start upload." };
    }

    return { ok: true, path: data.path, token: data.token };
}

/** Step 3: remember where the photo is. */
export async function savePropertyPhoto(propertyId: number): Promise<PhotoResult> {
    const context = await getPhotoContext(propertyId);
    if (!context.ok) return context;

    const { error } = await context.supabase
        .from("properties")
        .update({ photo_path: context.path })
        .eq("id", propertyId);

    if (error) {
        console.error("Failed to save photo path:", error.message);
        return { ok: false, error: "Could not save photo." };
    }

    revalidatePath("/properties/[propertyId]", "page");
    return { ok: true };
}

export async function removePropertyPhoto(propertyId: number): Promise<PhotoResult> {
    const context = await getPhotoContext(propertyId);
    if (!context.ok) return context;

    const { error: storageError } = await context.supabase.storage
        .from(PHOTO_BUCKET)
        .remove([context.path]);

    if (storageError) {
        console.error("Failed to delete photo:", storageError.message);
        return { ok: false, error: "Could not remove photo." };
    }

    const { error } = await context.supabase
        .from("properties")
        .update({ photo_path: null })
        .eq("id", propertyId);

    if (error) {
        console.error("Failed to clear photo path:", error.message);
        return { ok: false, error: "Could not remove photo." };
    }

    revalidatePath("/properties/[propertyId]", "page");
    return { ok: true };
}
