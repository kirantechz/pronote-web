"use client";

import { useState } from "react";
import { PAYMENT_TYPE_OPTIONS, PaymentType } from "@/lib/types";

type SubmitResult = { ok: true } | { ok: false; error: string };

type AddPaymentFormProps = {
    onAdd: (payload: {
        amount: number;
        payment_type: PaymentType;
        paid_on: string;
        note: string;
    }) => Promise<SubmitResult>;
};

export function AddPaymentForm({ onAdd }: AddPaymentFormProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const today = new Date().toISOString().slice(0, 10);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        const form = e.currentTarget;
        const formData = new FormData(form);

        const amount = Number(formData.get("amount"));
        const paymentType = formData.get("payment_type") as PaymentType;
        const paidOn = (formData.get("paid_on") as string) ?? "";
        const note = (formData.get("note") as string) ?? "";

        if (!amount || amount <= 0) {
            setError("Enter a positive amount.");
            return;
        }
        if (!paidOn) {
            setError("Choose the payment date.");
            return;
        }

        setLoading(true);
        const result = await onAdd({ amount, payment_type: paymentType, paid_on: paidOn, note: note.trim() });
        setLoading(false);

        if (!result.ok) {
            setError(result.error);
            return;
        }

        form.reset();
    };

    const inputClass =
        "mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 rounded-lg border border-zinc-800 bg-zinc-950/50 p-3 sm:grid-cols-2"
        >
            <div>
                <label htmlFor="amount" className="block text-xs text-zinc-400">
                    Amount (₹)
                </label>
                <input id="amount" name="amount" type="number" step="0.01" min="0" className={inputClass} />
            </div>
            <div>
                <label htmlFor="payment_type" className="block text-xs text-zinc-400">
                    Type
                </label>
                <select id="payment_type" name="payment_type" defaultValue="interest" className={inputClass}>
                    {PAYMENT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="paid_on" className="block text-xs text-zinc-400">
                    Paid on
                </label>
                <input id="paid_on" name="paid_on" type="date" defaultValue={today} className={inputClass} />
            </div>
            <div>
                <label htmlFor="note" className="block text-xs text-zinc-400">
                    Note (optional)
                </label>
                <input id="note" name="note" type="text" className={inputClass} />
            </div>
            <div className="col-span-2">
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? "Adding..." : "Add payment"}
                </button>
                {error && (
                    <p role="alert" className="mt-1 text-xs text-red-400">
                        {error}
                    </p>
                )}
            </div>
        </form>
    );
}
