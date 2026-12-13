// features/properties/components/delete-proeprty-form.tsx

"use client"

import { useActionState, useEffect, useState } from "react";
import { deleteProperty, type DeletePropertyState } from "../actions";
import { 
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type DeletePropertyDialogProps = {
    propertyId: string,
    // TODO: update to pass in address
    // propertyAddress: string
}

export function DeletePropertyDialog(props: DeletePropertyDialogProps) {
    const [open, setOpen] = useState(false);
    const [state, formAction, pending] = useActionState<DeletePropertyState, FormData>(
        deleteProperty,
        null,
    );

    useEffect(() => {
        if (state?.ok) setOpen(false);
    })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger render={<Button type="button" size="lg" variant="destructive"/>}>
                Delete property
            </DialogTrigger>

            <DialogContent className="max-w-lg sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Delete property</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to DELETE this property?
                    </DialogDescription>
                </DialogHeader>

                <form action={formAction} className="flex w-full flex-col gap-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <Label htmlFor="address">Address</Label>
                            <Input type="text" name="address" id="address" />

                            <Label htmlFor="verify_id">Type the Property ID Below to Delete: {props.propertyId}</Label>
                            <Input type="number" name="verify_id" id="verify_id"/>

                            <Input type="number" name="property_id" defaultValue={props.propertyId} hidden/>
                        </div>
                    </div>

                    {state?.ok === false ? (
                        <p aria-live="polite" role="alert" className="text-sm text-destructive">
                            {state.error}
                        </p>
                    ) : null}

                    <DialogFooter className="px-0">
                        <Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={pending}>
                            {pending ? "Deleting…" : "Delete Property"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}