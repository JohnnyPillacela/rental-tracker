// features/properties/components/property-photo.tsx

"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
    createPropertyPhotoUpload,
    removePropertyPhoto,
    savePropertyPhoto,
} from "../actions";
import { MAX_PHOTO_BYTES, PHOTO_BUCKET, PHOTO_TYPES } from "../photo";

type PropertyPhotoProps = {
    propertyId: number;
    photoUrl: string | null;
    alt: string;
    fallback: string;
};

export function PropertyPhoto({ propertyId, photoUrl, alt, fallback }: PropertyPhotoProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = ""; // lets the user pick the same file again
        if (!file) return;

        if (!PHOTO_TYPES.includes(file.type)) {
            setError("Use a JPEG, PNG, or WebP photo.");
            return;
        }
        if (file.size > MAX_PHOTO_BYTES) {
            setError("Photo must be 5 MB or smaller.");
            return;
        }

        setError(null);
        startTransition(async () => {
            try {
                const upload = await createPropertyPhotoUpload(propertyId);
                if (!upload.ok) {
                    setError(upload.error);
                    return;
                }

                // Step 2: straight from the browser to Supabase.
                const { error: uploadError } = await createClient()
                    .storage.from(PHOTO_BUCKET)
                    .uploadToSignedUrl(upload.path, upload.token, file, { upsert: true });
                if (uploadError) {
                    setError("Upload failed. Try again.");
                    return;
                }

                const saved = await savePropertyPhoto(propertyId);
                if (!saved.ok) setError(saved.error);
            } catch {
                setError("Upload failed. Try again.");
            }
        });
    }

    function handleRemove() {
        setError(null);
        startTransition(async () => {
            try {
                const removed = await removePropertyPhoto(propertyId);
                if (!removed.ok) setError(removed.error);
            } catch {
                setError("Could not remove photo.");
            }
        });
    }

    return (
        <div>
            <div className="relative h-64 overflow-hidden rounded-xl bg-primary">
                {photoUrl ? (
                    <Image src={photoUrl} alt={alt} fill unoptimized className="object-cover" />
                ) : (
                    <div className="flex size-full items-center justify-center text-6xl font-semibold text-primary-foreground">
                        {fallback}
                    </div>
                )}

                <div className="absolute bottom-3 left-3 flex gap-2">
                    <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={pending}
                        onClick={() => inputRef.current?.click()}
                    >
                        {pending ? "Saving…" : photoUrl ? "Change photo" : "Add photo"}
                    </Button>
                    {photoUrl ? (
                        <Button type="button" size="sm" variant="secondary" disabled={pending} onClick={handleRemove}>
                            Remove
                        </Button>
                    ) : null}
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept={PHOTO_TYPES.join(",")}
                onChange={handleFileChange}
                aria-label="Property photo"
                hidden
            />

            {error ? (
                <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>
            ) : null}
        </div>
    );
}