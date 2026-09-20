"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dashboardApi, notesApi } from "./api";
import { PaymentType } from "./types";

// notesApi/dashboardApi return {ok, data|error} rather than throwing.
// TanStack Query needs a thrown Error to populate `.error` / `isError`,
// so every query/mutation fn unwraps through this once.
function unwrap<T>(result: { ok: true; data: T } | { ok: false; error: string }): T {
    if (!result.ok) throw new Error(result.error);
    return result.data;
}

export const noteKeys = {
    all: ["notes"] as const,
    list: () => [...noteKeys.all, "list"] as const,
    detail: (id: number) => [...noteKeys.all, "detail", id] as const,
};

export const dashboardKey = ["dashboard"] as const;

export function useNotesQuery() {
    return useQuery({
        queryKey: noteKeys.list(),
        queryFn: async () => unwrap(await notesApi.list()),
    });
}

export function useDashboardQuery() {
    return useQuery({
        queryKey: dashboardKey,
        queryFn: async () => unwrap(await dashboardApi.get()),
    });
}

export function useNoteQuery(id: number) {
    return useQuery({
        queryKey: noteKeys.detail(id),
        queryFn: async () => unwrap(await notesApi.get(id)),
        enabled: Number.isFinite(id),
    });
}

export function useCreateNoteMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (formData: FormData) => unwrap(await notesApi.create(formData)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: noteKeys.list() });
            queryClient.invalidateQueries({ queryKey: dashboardKey });
        },
    });
}

export function useUpdateNoteMutation(id: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (formData: FormData) => unwrap(await notesApi.update(id, formData)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: noteKeys.list() });
            queryClient.invalidateQueries({ queryKey: noteKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: dashboardKey });
        },
    });
}

export function useDeleteNoteMutation() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => unwrap(await notesApi.remove(id)),
        onSuccess: (_data, id) => {
            queryClient.invalidateQueries({ queryKey: noteKeys.list() });
            queryClient.removeQueries({ queryKey: noteKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: dashboardKey });
        },
    });
}

export function useSetCompletedMutation(id: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (completed: boolean) => unwrap(await notesApi.setCompleted(id, completed)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: noteKeys.list() });
            queryClient.invalidateQueries({ queryKey: noteKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: dashboardKey });
        },
    });
}

export function useAddPaymentMutation(id: number) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: { amount: number; payment_type: PaymentType; paid_on: string; note: string }) =>
            unwrap(await notesApi.addPayment(id, payload)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: noteKeys.detail(id) });
            queryClient.invalidateQueries({ queryKey: dashboardKey });
        },
    });
}
