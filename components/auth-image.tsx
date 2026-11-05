"use client";

import { useEffect, useState } from "react";
import { BASE_URL } from "@/lib/api";
import { getSession } from "@/lib/session";

type AuthImageProps = {
    path: string;
    alt: string;
    className?: string;
    /** When true, clicking the image opens a full-screen preview. */
    expandable?: boolean;
};

export function AuthImage({ path, alt, className, expandable = false }: AuthImageProps) {
    const [src, setSrc] = useState<string | null>(null);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        let objectUrl: string | null = null;
        let cancelled = false;

        async function load() {
            const session = getSession();
            if (!session) return;

            const res = await fetch(`${BASE_URL}${path}`, {
                headers: { Authorization: `Bearer ${session.token}` },
            });
            if (!res.ok || cancelled) return;

            const blob = await res.blob();
            objectUrl = URL.createObjectURL(blob);
            if (!cancelled) setSrc(objectUrl);
        }

        load();

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [path]);

    useEffect(() => {
        if (!expanded) return;

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setExpanded(false);
        };
        document.addEventListener("keydown", onKeyDown);

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = originalOverflow;
        };
    }, [expanded]);

    if (!src) {
        return <div className={`animate-pulse bg-zinc-800 ${className ?? ""}`} />;
    }

    const thumbnail = (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={src}
            alt={alt}
            className={`${className ?? ""} ${expandable ? "cursor-zoom-in" : ""}`}
            onClick={expandable ? () => setExpanded(true) : undefined}
        />
    );

    if (!expandable) return thumbnail;

    return (
        <>
            {thumbnail}
            {expanded && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={alt}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
                    onClick={() => setExpanded(false)}
                >
                    <button
                        onClick={() => setExpanded(false)}
                        aria-label="Close"
                        className="absolute right-4 top-4 rounded-lg p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
                    >
                        ✕
                    </button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={src}
                        alt={alt}
                        className="max-h-[90vh] max-w-full cursor-zoom-out rounded-lg object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
}
