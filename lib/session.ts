import { User } from "./types";

const STORAGE_KEY = "pronote.session";

export type Session = {
    token: string;
    user: User;
};

export function getSession(): Session | null {
    if (typeof window === "undefined") return null;

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
        return JSON.parse(raw) as Session;
    } catch {
        localStorage.removeItem(STORAGE_KEY);
        return null;
    }
}

export function setSession(session: Session) {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
}
