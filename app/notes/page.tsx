"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RequireAuth } from "@/components/require-auth";
import { useAuth } from "@/app/hooks/useAuth";
import { dashboardApi, notesApi } from "@/lib/api";
import { DashboardSummary, INTEREST_TYPE_OPTIONS, Note } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import { NoteForm } from "@/components/note-form";
import { AuthImage } from "@/components/auth-image";
import { StatTile } from "@/components/ui/stat-tile";
import {
    BadgeCheckIcon,
    BanknoteIcon,
    CalendarIcon,
    ChevronRightIcon,
    DocumentIcon,
    InboxDownIcon,
    SearchIcon,
    TrendingUpIcon,
    UsersIcon,
    XIcon,
} from "@/components/ui/icons";
import { API_ENDPOINTS } from "@/lib/endpoints";

function interestLabel(type: Note["interest_type"]) {
    return INTEREST_TYPE_OPTIONS.find((opt) => opt.value === type)?.label ?? type;
}

function formatRupees(value: number) {
    return `₹${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

type StatusFilter = "all" | "active" | "completed";

const STATUS_FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
];

function NotesHome() {
    const { user, logout } = useAuth();
    const [notes, setNotes] = useState<Note[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [summaryLoading, setSummaryLoading] = useState(true);
    const [summaryError, setSummaryError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

    useEffect(() => {
        let ignore = false;

        notesApi.list().then((result) => {
            if (ignore) return;
            setLoading(false);
            if (!result.ok) {
                setError(result.error);
                return;
            }
            setError(null);
            setNotes(result.data);
        });

        return () => {
            ignore = true;
        };
    }, []);

    useEffect(() => {
        let ignore = false;

        dashboardApi.get().then((result) => {
            if (ignore) return;
            setSummaryLoading(false);
            if (!result.ok) {
                setSummaryError(result.error);
                return;
            }
            setSummaryError(null);
            setSummary(result.data);
        });

        return () => {
            ignore = true;
        };
    }, []);

    const filteredNotes = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return notes.filter((note) => {
            if (statusFilter === "active" && note.is_completed) return false;
            if (statusFilter === "completed" && !note.is_completed) return false;

            if (!query) return true;
            return (
                note.borrower_name.toLowerCase().includes(query) ||
                note.borrower_phone.toLowerCase().includes(query) ||
                note.witness_name.toLowerCase().includes(query) ||
                note.witness_phone.toLowerCase().includes(query)
            );
        });
    }, [notes, searchQuery, statusFilter]);

    return (
        <main className="min-h-screen bg-black px-4 py-12 text-white">
            <div className="mx-auto max-w-3xl">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Welcome, {user?.name}</h1>
                    <button
                        onClick={logout}
                        className="rounded-lg border border-zinc-800 bg-red-700 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-red-800"
                    >
                        Log out
                    </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <StatTile
                        label="Outstanding principal"
                        value={summary ? formatRupees(summary.outstanding_principal) : ""}
                        loading={summaryLoading}
                        accent="blue"
                        icon={<BanknoteIcon />}
                    />
                    <StatTile
                        label="Interest earned so far"
                        value={summary ? formatRupees(summary.interest_earned_so_far) : ""}
                        loading={summaryLoading}
                        accent="emerald"
                        icon={<TrendingUpIcon />}
                    />
                    <StatTile
                        label="Interest received to date"
                        value={summary ? formatRupees(summary.total_interest_received) : ""}
                        loading={summaryLoading}
                        accent="amber"
                        icon={<InboxDownIcon />}
                    />
                    <div className="grid grid-cols-2 gap-3">
                        <StatTile
                            label="Active bonds"
                            value={summary ? String(summary.active_bond_count) : ""}
                            loading={summaryLoading}
                            accent="indigo"
                            icon={<DocumentIcon />}
                        />
                        <StatTile
                            label="Completed bonds"
                            value={summary ? String(summary.completed_bond_count) : ""}
                            loading={summaryLoading}
                            accent="teal"
                            icon={<BadgeCheckIcon />}
                        />
                    </div>
                </div>
                {summaryError && (
                    <p role="alert" className="mt-2 text-sm text-red-400">
                        {summaryError}
                    </p>
                )}
                <div className="mt-8 flex items-center justify-between">
                    <h2 className="text-lg font-medium text-zinc-200">Your notes</h2>
                    <button
                        onClick={() => setModalOpen(true)}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
                    >
                        + Create
                    </button>
                </div>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-xs">
                        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search by name or phone..."
                            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-8 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-500 transition hover:text-white"
                            >
                                <XIcon className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex gap-1 rounded-lg border border-zinc-800 bg-zinc-950 p-1">
                        {STATUS_FILTER_OPTIONS.map((opt) => (
                            <button
                                key={opt.value}
                                onClick={() => setStatusFilter(opt.value)}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                                    statusFilter === opt.value
                                        ? "bg-indigo-600 text-white"
                                        : "text-zinc-400 hover:text-white"
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading && <p className="mt-6 text-sm text-zinc-500">Loading notes...</p>}
                {error && (
                    <p role="alert" className="mt-6 text-sm text-red-400">
                        {error}
                    </p>
                )}
                {!loading && !error && notes.length === 0 && (
                    <p className="mt-6 text-sm text-zinc-500">
                        No notes yet. Create one to get started.
                    </p>
                )}
                {!loading && !error && notes.length > 0 && filteredNotes.length === 0 && (
                    <p className="mt-6 text-sm text-zinc-500">
                        No notes match your search or filter.
                    </p>
                )}

                <div className="mt-4 space-y-2">
                    {filteredNotes.map((note) => {
                        const statusColor = note.is_completed
                            ? { ring: "ring-emerald-500/40", text: "text-emerald-300", chip: "bg-emerald-500/15" }
                            : { ring: "ring-indigo-500/40", text: "text-indigo-300", chip: "bg-indigo-500/15" };

                        return (
                            <Link
                                key={note.id}
                                href={`/notes/${note.id}`}
                                className="group flex w-full items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 transition hover:border-zinc-700 hover:bg-zinc-900/70"
                            >
                                {note.has_image ? (
                                    <AuthImage
                                        path={API_ENDPOINTS.noteImage(note.id)}
                                        alt={`Bond for ${note.borrower_name}`}
                                        className={`h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-offset-2 ring-offset-zinc-900 ${statusColor.ring}`}
                                    />
                                ) : (
                                    <div
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-base font-semibold text-indigo-300 ring-2 ring-offset-2 ring-offset-zinc-900 ${statusColor.ring}`}
                                    >
                                        {note.borrower_name.charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium text-white transition group-hover:text-indigo-300">
                                        {note.borrower_name}
                                    </p>
                                    <p className="truncate text-sm text-zinc-500">{note.borrower_phone}</p>
                                    <p className="mt-0.5 text-sm font-semibold text-white sm:hidden">
                                        ₹{note.principal_amount.toLocaleString()}
                                    </p>
                                </div>

                                <div className="hidden w-32 shrink-0 flex-col items-end text-right sm:flex">
                                    <span className="text-base font-bold text-white">
                                        ₹{note.principal_amount.toLocaleString()}
                                    </span>
                                </div>

                                <div className="hidden w-24 shrink-0 items-center gap-1.5 text-xs text-zinc-500 md:flex">
                                    <CalendarIcon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{note.note_date}</span>
                                </div>

                                <div className="hidden w-32 shrink-0 items-center gap-1.5 text-xs text-zinc-500 lg:flex">
                                    <UsersIcon className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{note.witness_name}</span>
                                </div>

                                <div className="flex w-8 shrink-0 items-center justify-end gap-2 sm:w-24">
                                    <span
                                        className={`hidden rounded-full ${statusColor.chip} px-2 py-0.5 text-xs font-medium ${statusColor.text} sm:inline-block ${
                                            note.is_completed ? "" : "invisible"
                                        }`}
                                    >
                                        Completed
                                    </span>
                                    <ChevronRightIcon className="h-5 w-5 shrink-0 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:text-indigo-400" />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>

            <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create note">
                <NoteForm
                    submitLabel="Create note"
                    onSubmit={async (formData) => {
                        const result = await notesApi.create(formData);
                        if (!result.ok) return { ok: false, error: result.error };
                        setNotes((prev) => [result.data, ...prev]);
                        setModalOpen(false);
                        return { ok: true };
                    }}
                />
            </Modal>
        </main>
    );
}

export default function NotesPage() {
    return (
        <RequireAuth>
            <NotesHome />
        </RequireAuth>
    );
}
