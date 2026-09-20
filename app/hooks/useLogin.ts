"use client";

import { authApi } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { setSession } from "@/lib/session";

export function useLogin() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const login = async (email: string, password: string) => {
        setLoading(true);
        setError(null);
        const result = await authApi.login({ email, password });
        setLoading(false);

        if (!result.ok) {
            setError(result.error);
            return;
        }

        setSession({ token: result.data.token, user: result.data.user });
        router.push("/");
        return result.data;
    };

    return { login, loading, error };
}
