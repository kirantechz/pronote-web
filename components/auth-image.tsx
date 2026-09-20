"use client";

import { useEffect, useState } from "react";
import { BASE_URL } from "@/lib/api";
import { getSession } from "@/lib/session";

type AuthImageProps = {
    path: string;
    alt: string;
    className?: string;
};

export function AuthImage({ path, alt, className }: AuthImageProps) {
    const [src, setSrc] = useState<string | null>(null);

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

    if (!src) {
        return <div className={`animate-pulse bg-zinc-800 ${className ?? ""}`} />;
    }

    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} />;
}
