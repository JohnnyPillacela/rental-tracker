// features/tenants/actions.ts

"use server";

import { revalidatePath } from "next/cache";
import { isValid, parseISO } from "date-fns";
import { formatDate, formatMonthLabel } from "@/features/properties/format";
import { createClient, getUserResult } from "@/lib/supabase/server";
import { ROOM_LABELS } from "./rooms";

export type AddTenantState =
    | { ok: true }
    | { ok: false; error: string }
    | null;

export type MoveOutState =
    | { ok: true }
    | { ok: false; error: string }
    | null;

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EXCLUSION_VIOLATION = "23P01";

function isDate(value: string): boolean {
    return DATE_RE.test(value) && isValid(parseISO(value));
}

export async function addTenant(
    _prev: AddTenantState,
    formData: FormData,
): Promise<AddTenantState> {
    const read = (name: string) => formData.get(name)?.toString().trim() ?? "";

    const values = {
        first_name: read("first_name"),
        last_name: read("last_name"),
        phone: read("phone"),
        email: read("email"),
        monthly_rent: read("monthly_rent"),
        rent_due_day: read("rent_due_day"),
        start_date: read("start_date"),
        lease_type: read("lease_type"),
        lease_end_date: read("lease_end_date"),
    };
    const fail = (error: string): AddTenantState => ({ ok: false, error });

    const unitId = Number(read("unit_id"));
    const byRoom = read("by_room") === "true";
    const roomLabel = byRoom ? read("room_label") : null;
    const monthlyRent = Math.round(Number(values.monthly_rent) * 100) / 100;
    const rentDueDay = Number(values.rent_due_day);

    if (!Number.isInteger(unitId) || unitId <= 0) {
        return fail("Invalid apartment.");
    }
    if (!values.first_name || !values.last_name || !values.phone) {
        return fail("First name, last name, and phone are required.");
    }
    if (values.email && !EMAIL_RE.test(values.email)) {
        return fail("Enter a valid email.");
    }
    if (byRoom && !ROOM_LABELS.some((label) => label === roomLabel)) {
        return fail("Choose a room.");
    }
    if (!Number.isFinite(monthlyRent) || monthlyRent <= 0) {
        return fail("Monthly rent must be above zero.");
    }
    if (!Number.isInteger(rentDueDay) || rentDueDay < 1 || rentDueDay > 28) {
        return fail("Due day must be between 1 and 28.");
    }
    if (!isDate(values.start_date)) {
        return fail("Enter a valid start date.");
    }
    if (values.lease_type !== "fixed" && values.lease_type !== "month_to_month") {
        return fail("Choose a lease type.");
    }

    // Null = month-to-month.
    const leaseEndDate = values.lease_type === "fixed" ? values.lease_end_date : null;

    if (leaseEndDate !== null && !isDate(leaseEndDate)) {
        return fail("Enter a valid lease end date.");
    }
    if (leaseEndDate !== null && leaseEndDate < values.start_date) {
        return fail("The lease can't end before the start date.");
    }

    const userResult = await getUserResult();
    if (!userResult.ok) {
        return fail("Service temporarily unavailable. Try again.");
    }
    if (!userResult.data) {
        return fail("You must be signed in.");
    }

    const supabase = await createClient();
    const { data: tenant, error: tenantError } = await supabase
        .from("tenants")
        .insert({
            first_name: values.first_name,
            last_name: values.last_name,
            phone: values.phone,
            email: values.email || null,
        })
        .select("id")
        .single();

    if (tenantError) {
        console.error("Failed to add tenant:", tenantError.message);
        return fail("Could not add tenant.");
    }

    const { error: tenancyError } = await supabase.from("tenancies").insert({
        unit_id: unitId,
        tenant_id: tenant.id,
        room_label: roomLabel,
        monthly_rent: monthlyRent,
        rent_due_day: rentDueDay,
        start_date: values.start_date,
        lease_end_date: leaseEndDate,
    });

    if (tenancyError) {
        console.error("Failed to add tenancy:", tenancyError.message);

        // Don't leave a tenant behind without a lease.
        const { error: cleanupError } = await supabase
            .from("tenants")
            .delete()
            .eq("id", tenant.id);
        if (cleanupError) {
            console.error("Failed to remove tenant:", cleanupError.message);
        }

        if (tenancyError.code === EXCLUSION_VIOLATION) {
            return fail(
                tenancyError.message.includes("tenancies_one_lease_per_room")
                    ? "That room is already rented for those dates."
                    : "This floor already has a lease that conflicts with those dates.",
            );
        }
        return fail("Could not add tenant.");
    }

    revalidatePath("/properties/[propertyId]", "page");
    return { ok: true };
}

/** Sets the tenant's last day. A blank date means they are not moving out. */
export async function setMoveOutDate(
    _prev: MoveOutState,
    formData: FormData,
): Promise<MoveOutState> {
    const fail = (error: string): MoveOutState => ({ ok: false, error });

    const tenancyId = Number(formData.get("tenancy_id"));
    const moveOutDate = formData.get("move_out_date")?.toString().trim() || null;

    if (!Number.isInteger(tenancyId) || tenancyId <= 0) {
        return fail("Invalid tenant.");
    }
    if (moveOutDate !== null && !isDate(moveOutDate)) {
        return fail("Enter a valid last day.");
    }

    const userResult = await getUserResult();
    if (!userResult.ok) {
        return fail("Service temporarily unavailable. Try again.");
    }
    if (!userResult.data) {
        return fail("You must be signed in.");
    }

    // Row-level security only returns the landlord's own tenancies.
    const supabase = await createClient();
    const { data: tenancy, error: tenancyError } = await supabase
        .from("tenancies")
        .select("start_date, tenant:tenants!inner (first_name)")
        .eq("id", tenancyId)
        .maybeSingle();

    if (tenancyError) {
        console.error("Failed to load tenancy:", tenancyError.message);
        return fail("Could not save the move-out date.");
    }
    if (!tenancy) {
        return fail("Tenant not found.");
    }

    if (moveOutDate !== null) {
        if (moveOutDate < tenancy.start_date) {
            return fail(
                `The last day can't be before ${formatDate(tenancy.start_date)}, when they moved in.`,
            );
        }

        // Rent already paid for a later month would be left without a lease.
        const moveOutMonth = `${moveOutDate.slice(0, 7)}-01`;
        const { data: laterPayment, error: paymentError } = await supabase
            .from("rent_payments")
            .select("period_month")
            .eq("tenancy_id", tenancyId)
            .gt("period_month", moveOutMonth)
            .order("period_month", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (paymentError) {
            console.error("Failed to check payments:", paymentError.message);
            return fail("Could not save the move-out date.");
        }
        if (laterPayment) {
            return fail(
                `${tenancy.tenant.first_name} already has a payment for ${formatMonthLabel(laterPayment.period_month)}. Choose a later date or remove that payment first.`,
            );
        }
    }

    const { data: updated, error: updateError } = await supabase
        .from("tenancies")
        .update({ end_date: moveOutDate })
        .eq("id", tenancyId)
        .select("id")
        .maybeSingle();

    if (updateError) {
        console.error("Failed to set move-out date:", updateError.message);
        return fail(
            updateError.code === EXCLUSION_VIOLATION
                ? "Someone else is already booked for those dates."
                : "Could not save the move-out date.",
        );
    }
    if (!updated) {
        return fail("Tenant not found.");
    }

    revalidatePath("/properties/[propertyId]", "page");
    return { ok: true };
}