"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { RequireAuth } from "@/components/require-auth";
import {
    useAddPaymentMutation,
    useDeleteNoteMutation,
    useNoteQuery,
    useSetCompletedMutation,
    useUpdateNoteMutation,
} from "@/lib/queries";
import { INTEREST_TYPE_OPTIONS, LogType, NoteDetail } from "@/lib/types";
import { NoteForm } from "@/components/note-form";
import { AddPaymentForm } from "@/components/add-payment-form";
import { AuthImage } from "@/components/auth-image";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { StatTile } from "@/components/ui/stat-tile";
import { MemberChips } from "@/components/ui/member-chips";
import { Spinner } from "@/components/ui/spinner";
import { TrendingUpIcon } from "@/components/ui/icons";
import { API_ENDPOINTS } from "@/lib/endpoints";

function formatRupees(value: number) {
    return `₹${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function interestLabel(type: NoteDetail["interest_type"]) {
    return INTEREST_TYPE_OPTIONS.find((opt) => opt.value === type)?.label ?? type;
}

const LOG_LABELS: Record<LogType, string> = {
    created: "Created",
    updated: "Edited",
    completed: "Marked completed",
    reactivated: "Marked active",
    payment: "Payment",
};

function NoteDetailView() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const noteId = Number(params.id);

    const [editing, setEditing] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [completeDialogOpen, setCompleteDialogOpen] = useState(false);

    const { data: note, isLoading, isError, error } = useNoteQuery(noteId);
    const updateNote = useUpdateNoteMutation(noteId);
    const deleteNote = useDeleteNoteMutation();
    const setCompleted = useSetCompletedMutation(noteId);
    const addPayment = useAddPaymentMutation(noteId);

    const handleToggleCompleted = async () => {
        if (!note) return;
        await setCompleted.mutateAsync(!note.is_completed);
        setCompleteDialogOpen(false);
    };

    const handleDelete = async () => {
        try {
            await deleteNote.mutateAsync(noteId);
            router.push("/notes");
        } catch {
            setDeleteDialogOpen(false);
        }
    };

    if (isLoading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-black">
                <div className="flex flex-col items-center gap-3">
                    <Spinner className="h-8 w-8" />
                    <p className="text-sm text-zinc-500">Loading note...</p>
                </div>
            </main>
        );
    }

    if (isError || !note) {
        return (
            <main className="min-h-screen bg-black px-4 py-12 text-white">
                <div className="mx-auto max-w-2xl">
                    <p role="alert" className="text-sm text-red-400">
                        {error?.message ?? "Note not found."}
                    </p>
                    <Link href="/notes" className="mt-4 inline-block text-sm text-indigo-400 hover:text-indigo-300">
                        ← Back to notes
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-black px-4 py-12 text-white">
            <div className="mx-auto max-w-2xl">
                <Link href="/notes" className="text-sm text-indigo-400 hover:text-indigo-300">
                    ← Back to notes
                </Link>

                <div className="mt-4 flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">{note.borrower_name}</h1>
                    {note.is_completed && (
                        <span className="rounded-full bg-emerald-900/60 px-3 py-1 text-xs text-emerald-300">
                            Completed{note.completed_at ? ` · ${note.completed_at.slice(0, 10)}` : ""}
                        </span>
                    )}
                </div>
                <MemberChips members={note.members} />

                {editing ? (
                    <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                        <NoteForm
                            initialNote={note}
                            submitLabel="Save changes"
                            onSubmit={async (formData) => {
                                try {
                                    await updateNote.mutateAsync(formData);
                                    setEditing(false);
                                    return { ok: true };
                                } catch (e) {
                                    return { ok: false, error: e instanceof Error ? e.message : "Failed to update note" };
                                }
                            }}
                        />
                        <button
                            onClick={() => setEditing(false)}
                            className="mt-3 w-full rounded-lg border border-zinc-800 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
                        <div className="flex flex-col items-start gap-4 sm:flex-row">
                            {note.has_image && (
                                <AuthImage
                                    path={API_ENDPOINTS.noteImage(note.id)}
                                    alt={`Bond for ${note.borrower_name}`}
                                    className="h-20 w-20 shrink-0 rounded-lg border border-zinc-800 object-cover"
                                    expandable
                                />
                            )}
                            <dl className="grid flex-1 grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
                                <div>
                                    <dt className="text-zinc-500">Borrower</dt>
                                    <dd className="text-white">
                                        {note.borrower_name} · {note.borrower_phone}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">Witness</dt>
                                    <dd className="text-white">
                                        {note.witness_name} · {note.witness_phone}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">Principal</dt>
                                    <dd className="text-white">₹{note.principal_amount.toLocaleString()}</dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">Interest</dt>
                                    <dd className="text-white">
                                        {note.interest_rate} · {interestLabel(note.interest_type)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-zinc-500">Date of note</dt>
                                    <dd className="text-white">{note.note_date}</dd>
                                </div>
                                {note.description && (
                                    <div className="col-span-2">
                                        <dt className="text-zinc-500">Notes</dt>
                                        <dd className="text-white">{note.description}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2">
                            <button
                                onClick={() => setEditing(true)}
                                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
                            >
                                Edit note
                            </button>
                            <button
                                onClick={() => setCompleteDialogOpen(true)}
                                className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
                            >
                                {note.is_completed ? "Mark as active" : "Mark as completed"}
                            </button>
                            <button
                                onClick={() => setDeleteDialogOpen(true)}
                                className="rounded-lg border border-red-900 px-3 py-1.5 text-sm text-red-400 transition hover:bg-red-950"
                            >
                                Delete note
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-6">
                    <StatTile
                        label="Interest earned so far"
                        value={formatRupees(note.interest_earned_so_far)}
                        accent="emerald"
                        icon={<TrendingUpIcon />}
                    />
                </div>

                <div className="mt-8">
                    <h2 className="text-lg font-medium text-zinc-200">Activity</h2>
                    <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                        <span className="text-zinc-400">
                            Principal remaining: <span className="text-white">₹{note.principal_remaining.toLocaleString()}</span>
                        </span>
                        <span className="text-zinc-400">
                            Interest paid: <span className="text-white">₹{note.total_interest_paid.toLocaleString()}</span>
                        </span>
                        <span className="text-zinc-400">
                            Principal paid: <span className="text-white">₹{note.total_principal_paid.toLocaleString()}</span>
                        </span>
                    </div>

                    <div className="mt-4">
                        <AddPaymentForm
                            onAdd={async (payload) => {
                                try {
                                    await addPayment.mutateAsync(payload);
                                    return { ok: true };
                                } catch (e) {
                                    return { ok: false, error: e instanceof Error ? e.message : "Failed to add payment" };
                                }
                            }}
                        />
                    </div>

                    <div className="mt-4 space-y-2">
                        {note.logs.length === 0 && (
                            <p className="text-sm text-zinc-500">No activity yet.</p>
                        )}
                        {note.logs.map((entry) => (
                            <div
                                key={entry.id}
                                className="flex items-start justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm"
                            >
                                <div>
                                    <span
                                        className={`mr-2 rounded-full px-2 py-0.5 text-xs ${
                                            entry.log_type === "payment"
                                                ? entry.payment_type === "interest"
                                                    ? "bg-sky-900/60 text-sky-300"
                                                    : "bg-amber-900/60 text-amber-300"
                                                : "bg-zinc-800 text-zinc-300"
                                        }`}
                                    >
                                        {LOG_LABELS[entry.log_type]}
                                    </span>
                                    {entry.log_type === "payment" && entry.amount !== null && (
                                        <span className="text-white">₹{entry.amount.toLocaleString()}</span>
                                    )}
                                    {entry.detail && <span className="ml-2 text-zinc-500">{entry.detail}</span>}
                                </div>
                                <span className="shrink-0 text-zinc-500">
                                    {entry.paid_on ?? new Date(entry.created_at).toLocaleString()}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={completeDialogOpen}
                onClose={() => setCompleteDialogOpen(false)}
                onConfirm={handleToggleCompleted}
                title={note.is_completed ? "Mark as active?" : "Mark as completed?"}
                message={
                    note.is_completed
                        ? "This will mark the note as active again."
                        : "This will mark the note as completed. You can undo this later."
                }
                confirmLabel={note.is_completed ? "Mark as active" : "Mark as completed"}
            />

            <ConfirmDialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                onConfirm={handleDelete}
                title="Delete this note?"
                message="This permanently deletes the note along with its payment history and activity log. This cannot be undone."
                confirmLabel="Delete note"
                danger
            />
        </main>
    );
}

export default function NoteDetailPage() {
    return (
        <RequireAuth>
            <NoteDetailView />
        </RequireAuth>
    );
}
