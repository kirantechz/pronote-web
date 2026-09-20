export const API_ENDPOINTS = {
    register: "/api/v1/user/register",
    login: "/api/v1/user/login",
    notes: "/api/v1/notes",
    note: (id: number) => `/api/v1/notes/${id}`,
    noteImage: (id: number) => `/api/v1/notes/${id}/image`,
    noteComplete: (id: number) => `/api/v1/notes/${id}/complete`,
    notePayments: (id: number) => `/api/v1/notes/${id}/payments`,
    dashboard: "/api/v1/dashboard",
} as const;
