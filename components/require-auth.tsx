"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/hooks/useAuth";
import { Spinner } from "@/components/ui/spinner";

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
                <Spinner className="h-6 w-6" />
            </main>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    return <>{children}</>;
}
