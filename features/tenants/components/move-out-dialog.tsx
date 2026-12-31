// features/tenants/components/move-out-dialog.tsx

"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import { EllipsisIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/features/properties/format";
import { setMoveOutDate, type MoveOutState } from "../actions";
import { dayAfter } from "../lease";

/** All dates are YYYY-MM-DD. */
type MoveOutMenuProps = {
    tenancyId: number;
    tenantName: string;
    /** What becomes free: the room, or the floor for a whole-apartment lease. */
    placeName: string;
    startDate: string;
    leaseEndDate: string | null;
    moveOutDate: string | null;
    today: string;
};

export function MoveOutMenu({ tenantName, ...formProps }: MoveOutMenuProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`Options for ${tenantName}`}
                        />
                    }
                >
                    <EllipsisIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-auto">
                    <DropdownMenuItem onClick={() => setOpen(true)}>
                        {formProps.moveOutDate === null ? "Move out" : "Change move-out"}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Move out {tenantName}</DialogTitle>
                        <DialogDescription>
                            Their lease and payments are kept as history.
                        </DialogDescription>
                    </DialogHeader>

                    <MoveOutForm {...formProps} setOpen={setOpen} />
                </DialogContent>
            </Dialog>
        </>
    );
}

type MoveOutFormProps = Omit<MoveOutMenuProps, "tenantName"> & {
    setOpen: (open: boolean) => void;
};

function MoveOutForm({
    tenancyId,
    placeName,
    startDate,
    leaseEndDate,
    moveOutDate,
    today,
    setOpen,
}: MoveOutFormProps) {
    const leaseEndIsAhead = leaseEndDate !== null && leaseEndDate >= today;
    const [lastDay, setLastDay] = useState(
        moveOutDate ?? (leaseEndIsAhead ? leaseEndDate : today),
    );
    const [state, formAction, pending] = useActionState<MoveOutState, FormData>(
        setMoveOutDate,
        null,
    );

    useEffect(() => {
        if (state?.ok) setOpen(false);
    }, [state, setOpen]);

    /** A blank date means they are not moving out. */
    function save(date: string) {
        const formData = new FormData();
        formData.set("tenancy_id", String(tenancyId));
        formData.set("move_out_date", date);
        startTransition(() => formAction(formData));
    }

    const inputId = `move_out_date-${tenancyId}`;

    return (
        <form
            className="flex w-full flex-col gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                save(lastDay);
            }}
        >
            <div>
                <Label htmlFor={inputId}>Last day</Label>
                <Input
                    type="date"
                    id={inputId}
                    min={startDate}
                    value={lastDay}
                    onChange={(event) => setLastDay(event.target.value)}
                    required
                />
                {lastDay ? (
                    <p className="text-xs text-muted-foreground">
                        {placeName} will be free from {formatDate(dayAfter(lastDay))}.
                    </p>
                ) : null}
            </div>

            {state?.ok === false ? (
                <p aria-live="polite" role="alert" className="text-sm text-destructive">
                    {state.error}
                </p>
            ) : null}

            <DialogFooter>
                {moveOutDate !== null ? (
                    <Button
                        type="button"
                        variant="ghost"
                        className="sm:mr-auto"
                        disabled={pending}
                        onClick={() => save("")}
                    >
                        Not moving out
                    </Button>
                ) : null}
                <Button
                    type="button"
                    variant="outline"
                    disabled={pending}
                    onClick={() => setOpen(false)}
                >
                    Cancel
                </Button>
                <Button type="submit" disabled={pending}>
                    {pending ? "Saving…" : moveOutDate === null ? "Move out" : "Save"}
                </Button>
            </DialogFooter>
        </form>
    );
}
