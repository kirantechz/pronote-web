"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { registerFormData } from "@/lib/types";
import { authApi } from "@/lib/api";
import { setSession } from "@/lib/session";

export function useRegister() {
   const router = useRouter();
   const [loading, setLoading] = useState<boolean>(false);
   const [error, setError] = useState<string | null>(null);

   const register = async (data: registerFormData) => {
    setLoading(true);
    setError(null);

    const result = await authApi.register(data);
    setLoading(false);

    if (!result.ok) {
        setError(result.error);
        return;
    }

    setSession({ token: result.data.token, user: result.data.user });
    router.push("/");
    return result.data;
   };

   return { register, loading, error };
}
