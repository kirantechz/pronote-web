"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getSession, Session } from "@/lib/session";

export function useAuth() {
    const router = useRouter();
    const [session, setSessionState] = useState<Session | null>(null);
    const [checked, setChecked] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSessionState(getSession());
        setChecked(true);
    }, []);

    const logout = () => {
        clearSession();
        setSessionState(null);
        router.push("/login");
    };
    //return fields
    return {
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: session !== null,
        checked,
        logout,
    };
}
