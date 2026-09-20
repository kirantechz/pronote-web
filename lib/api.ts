import { API_ENDPOINTS } from "./endpoints";
import { AuthResponse, DashboardSummary, Note, NoteDetail, NoteLog, PaymentType, registerFormData } from "./types";
import { getSession } from "./session";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";
type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };

async function request<T>(
    path: string,
    options: RequestInit = {}
): Promise<ApiResponse<T>> {
    try{
        const session = getSession();
        const isFormData = options.body instanceof FormData;

        const headers: HeadersInit = {
            ...(isFormData ? {} : { "Content-Type": "application/json" }),
            ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
            ...options.headers,
        };

        const res = await fetch(`${BASE_URL}${path}`,{
            ...options,
            headers,
        })

        const raw = await res.text();
        let json: unknown = null;
        if (raw) {
            try {
                json = JSON.parse(raw);
            } catch {
                // response wasn't JSON — e.g. Go's http.Error sends plain text
            }
        }

        if(!res.ok){
            const message =
                (json as { message?: string } | null)?.message ?? raw.trim() ?? "An error occurred";
            return {ok:false,error:message};
        }
        return {ok:true,data:json as T};
    }catch(e){
        const message = e instanceof Error ? e.message : "Network error, please try again."
        return {ok:false,error:message};
    }
}

export const authApi ={
    register: (body: registerFormData) => request<AuthResponse>(API_ENDPOINTS.register,{
        method: "POST",
        body: JSON.stringify(body)
    }),

    login: (body: { email: string; password: string; }) => request<AuthResponse>(API_ENDPOINTS.login,{
        method: "POST",
        body: JSON.stringify(body)
    })
}

export const notesApi = {
    list: () => request<Note[]>(API_ENDPOINTS.notes),

    get: (id: number) => request<NoteDetail>(API_ENDPOINTS.note(id)),

    create: (formData: FormData) =>
        request<Note>(API_ENDPOINTS.notes, {
            method: "POST",
            body: formData,
        }),

    update: (id: number, formData: FormData) =>
        request<void>(API_ENDPOINTS.note(id), {
            method: "PUT",
            body: formData,
        }),

    remove: (id: number) =>
        request<void>(API_ENDPOINTS.note(id), {
            method: "DELETE",
        }),

    setCompleted: (id: number, completed: boolean) =>
        request<void>(API_ENDPOINTS.noteComplete(id), {
            method: "PATCH",
            body: JSON.stringify({ completed }),
        }),

    addPayment: (id: number, payload: { amount: number; payment_type: PaymentType; paid_on: string; note: string }) =>
        request<NoteLog>(API_ENDPOINTS.notePayments(id), {
            method: "POST",
            body: JSON.stringify(payload),
        }),
};

export const dashboardApi = {
    get: () => request<DashboardSummary>(API_ENDPOINTS.dashboard),
};
