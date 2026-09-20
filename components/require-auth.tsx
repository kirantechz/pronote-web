"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";

export function RequireAuth({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const { isAuthenticated, checked } = useAuth();

    useEffect(() => {
        if (checked && !isAuthenticated) {
            router.replace("/login");
        }
    }, [checked, isAuthenticated, router]);

    if (!checked) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-black">
                <p className="text-sm text-zinc-500">Loading...</p>
            </main>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return <>{children}</>;
}
