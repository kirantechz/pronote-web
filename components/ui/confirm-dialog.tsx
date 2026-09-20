"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";

type ConfirmDialogProps = {
    open: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    title: string;
    message: string;
    confirmLabel: string;
    danger?: boolean;
};

export function ConfirmDialog({
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel,
    danger = false,
}: ConfirmDialogProps) {
    const [loading, setLoading] = useState(false);

    const handleConfirm = async () => {
        setLoading(true);
        await onConfirm();
        setLoading(false);
    };

    return (
        <Modal open={open} onClose={onClose} title={title}>
            <p className="text-sm text-zinc-400">{message}</p>
            <div className="mt-5 flex justify-end gap-2">
                <button
                    onClick={onClose}
                    disabled={loading}
                    className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-60"
                >
                    Cancel
                </button>
                <button
                    onClick={handleConfirm}
                    disabled={loading}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        danger ? "bg-red-600 hover:bg-red-500" : "bg-indigo-600 hover:bg-indigo-500"
                    }`}
                >
                    {loading ? "Working..." : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
