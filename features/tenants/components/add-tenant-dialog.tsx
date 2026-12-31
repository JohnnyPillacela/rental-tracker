// features/tenants/components/add-tenant-dialog.tsx

"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { addYears, format, isValid, parseISO, subDays } from "date-fns";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addTenant, type AddTenantState } from "../actions";
import { ROOM_LABELS } from "../rooms";

const LEASE_TYPES = [
    { value: "fixed", label: "Fixed term" },
    { value: "month_to_month", label: "Month-to-month" },
] as const;

type LeaseType = (typeof LEASE_TYPES)[number]["value"];

/** Last day of a one-year lease. Blank while the start date is incomplete. */
function oneYearLeaseEnd(startDate: string): string {
    const start = parseISO(startDate);
    if (!isValid(start)) return "";
    return format(subDays(addYears(start, 1), 1), "yyyy-MM-dd");
}

type AddTenantDialogProps = {
    unitId: number;
    unitName: string;
    takenRooms: string[];
    /** First free day (YYYY-MM-DD) of rooms whose tenant is moving out. */
    roomStartDates: Partial<Record<string, string>>;
    defaultByRoom: boolean;
    defaultStartDate: string; // YYYY-MM-DD
};

export function AddTenantDialog({ unitName, ...formProps }: AddTenantDialogProps) {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button type="button" size="sm" variant="outline" />}>
                <PlusIcon />
                Add tenant
            </DialogTrigger>

            <DialogContent className="max-w-lg sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Add tenant to {unitName}</DialogTitle>
                    <DialogDescription>
                        Their rent is added to this floor&apos;s total.
                    </DialogDescription>
                </DialogHeader>

                <AddTenantForm {...formProps} setOpen={setOpen} />
            </DialogContent>
        </Dialog>
    );
}

type AddTenantFormProps = Omit<AddTenantDialogProps, "unitName"> & {
    setOpen: (open: boolean) => void;
};

function AddTenantForm({
    unitId,
    takenRooms,
    roomStartDates,
    defaultByRoom,
    defaultStartDate,
    setOpen,
}: AddTenantFormProps) {
    const [byRoom, setByRoom] = useState(defaultByRoom);
    const [roomLabel, setRoomLabel] = useState("");
    const [leaseType, setLeaseType] = useState<LeaseType>("fixed");
    // Both dates are null until the landlord edits them. Until then, the start
    // date follows the chosen room and the lease end follows the start date.
    const [editedStartDate, setEditedStartDate] = useState<string | null>(null);
    const [editedLeaseEnd, setEditedLeaseEnd] = useState<string | null>(null);
    const roomStartDate = byRoom ? roomStartDates[roomLabel] : undefined;
    const startDate = editedStartDate ?? roomStartDate ?? defaultStartDate;
    const leaseEndDate = editedLeaseEnd ?? oneYearLeaseEnd(startDate);
    const [state, formAction, pending] = useActionState<AddTenantState, FormData>(
        addTenant,
        null,
    );

    useEffect(() => {
        if (state?.ok) setOpen(false);
    }, [state, setOpen]);

    // Every floor has its own form, so ids need the unit to stay unique.
    const fieldId = (name: string) => `${name}-${unitId}`;

    return (
        <form
            className="flex w-full flex-col gap-4"
            onSubmit={(event) => {
                // Submitting this way keeps the typed values if there is an error.
                event.preventDefault();
                const formData = new FormData(event.currentTarget);
                startTransition(() => formAction(formData));
            }}
        >
            <input type="hidden" name="unit_id" value={unitId} />
            <input type="hidden" name="by_room" value={String(byRoom)} />
            <input type="hidden" name="room_label" value={roomLabel} />
            <input type="hidden" name="lease_type" value={leaseType} />

            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-1">
                    <Label htmlFor={fieldId("first_name")}>First name</Label>
                    <Input type="text" name="first_name" id={fieldId("first_name")} required />
                </div>
                <div className="col-span-1">
                    <Label htmlFor={fieldId("last_name")}>Last name</Label>
                    <Input type="text" name="last_name" id={fieldId("last_name")} required />
                </div>
                <div className="col-span-1">
                    <Label htmlFor={fieldId("phone")}>Phone</Label>
                    <Input type="tel" name="phone" id={fieldId("phone")} required />
                </div>
                <div className="col-span-1">
                    <Label htmlFor={fieldId("email")}>Email (optional)</Label>
                    <Input type="email" name="email" id={fieldId("email")} />
                </div>

                <div className="col-span-2 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <Checkbox
                            id={fieldId("by_room")}
                            checked={byRoom}
                            onCheckedChange={(checked) => setByRoom(checked)}
                        />
                        <Label htmlFor={fieldId("by_room")}>Renting by room</Label>
                    </div>

                    {byRoom ? (
                        <div role="group" aria-label="Room" className="flex flex-wrap gap-2">
                            {ROOM_LABELS.map((label) => {
                                const taken = takenRooms.includes(label);
                                const selected = roomLabel === label;

                                return (
                                    <Button
                                        key={label}
                                        type="button"
                                        size="sm"
                                        variant={selected ? "default" : "outline"}
                                        aria-pressed={selected}
                                        disabled={taken}
                                        onClick={() => setRoomLabel(label)}
                                    >
                                        {taken ? `${label} (taken)` : label}
                                    </Button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground">
                            This tenant is renting the whole apartment.
                        </p>
                    )}
                </div>

                <div className="col-span-1">
                    <Label htmlFor={fieldId("monthly_rent")}>Monthly rent</Label>
                    <Input
                        type="number"
                        name="monthly_rent"
                        id={fieldId("monthly_rent")}
                        inputMode="decimal"
                        min="0.01"
                        step="0.01"
                        required
                    />
                </div>
                <div className="col-span-1">
                    <Label htmlFor={fieldId("rent_due_day")}>Due day (1–28)</Label>
                    <Input
                        type="number"
                        name="rent_due_day"
                        id={fieldId("rent_due_day")}
                        min="1"
                        max="28"
                        defaultValue="1"
                        required
                    />
                </div>

                <div className="col-span-2">
                    <p className="py-1 text-sm leading-none font-medium">Lease</p>
                    <div role="group" aria-label="Lease" className="my-1 flex flex-wrap gap-2">
                        {LEASE_TYPES.map(({ value, label }) => {
                            const selected = leaseType === value;

                            return (
                                <Button
                                    key={value}
                                    type="button"
                                    size="sm"
                                    variant={selected ? "default" : "outline"}
                                    aria-pressed={selected}
                                    onClick={() => setLeaseType(value)}
                                >
                                    {label}
                                </Button>
                            );
                        })}
                    </div>
                </div>

                <div className="col-span-1">
                    <Label htmlFor={fieldId("start_date")}>Start date</Label>
                    <Input
                        type="date"
                        name="start_date"
                        id={fieldId("start_date")}
                        value={startDate}
                        onChange={(event) => setEditedStartDate(event.target.value)}
                        required
                    />
                </div>
                {leaseType === "fixed" ? (
                    <div className="col-span-1">
                        <Label htmlFor={fieldId("lease_end_date")}>Lease ends</Label>
                        <Input
                            type="date"
                            name="lease_end_date"
                            id={fieldId("lease_end_date")}
                            min={startDate}
                            value={leaseEndDate}
                            onChange={(event) => setEditedLeaseEnd(event.target.value)}
                            required
                        />
                    </div>
                ) : null}
            </div>

            {state?.ok === false ? (
                <p aria-live="polite" role="alert" className="text-sm text-destructive">
                    {state.error}
                </p>
            ) : null}

            <DialogFooter className="px-0">
                <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => setOpen(false)}
                >
                    Cancel
                </Button>
                <Button type="submit" disabled={pending}>
                    {pending ? "Adding…" : "Add tenant"}
                </Button>
            </DialogFooter>
        </form>
    );
}