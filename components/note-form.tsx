"use client";

import { useState } from "react";
import { INTEREST_TYPE_OPTIONS, InterestType, MEMBER_OPTIONS, Note } from "@/lib/types";
import { AuthImage } from "@/components/auth-image";
import { API_ENDPOINTS } from "@/lib/endpoints";

type FieldErrors = Partial<
    Record<
        | "borrower_name"
        | "borrower_phone"
        | "witness_name"
        | "witness_phone"
        | "principal_amount"
        | "interest_rate"
        | "interest_type"
        | "note_date"
        | "bond_image",
        string
    >
>;

type Values = {
    borrower_name: string;
    borrower_phone: string;
    witness_name: string;
    witness_phone: string;
    principal_amount: string;
    interest_rate: string;
    interest_type: string;
    note_date: string;
    description: string;
    bond_image: File | null;
};

function validate(values: Values): FieldErrors {
    const errors: FieldErrors = {};

    if (values.borrower_name.trim().length < 2) {
        errors.borrower_name = "Enter the borrower's name.";
    }
    if (!/^\+?[0-9]{7,15}$/.test(values.borrower_phone.trim())) {
        errors.borrower_phone = "Enter a valid phone number.";
    }
    if (values.witness_name.trim().length < 2) {
        errors.witness_name = "Enter the witness's name.";
    }
    if (!/^\+?[0-9]{7,15}$/.test(values.witness_phone.trim())) {
        errors.witness_phone = "Enter a valid phone number.";
    }

    const principal = Number(values.principal_amount);
    if (!values.principal_amount || Number.isNaN(principal) || principal <= 0) {
        errors.principal_amount = "Enter a positive amount.";
    }

    const rate = Number(values.interest_rate);
    if (!values.interest_rate || Number.isNaN(rate) || rate < 0) {
        errors.interest_rate = "Enter a non-negative rate.";
    }

    if (!values.interest_type) {
        errors.interest_type = "Choose how interest is calculated.";
    }

    if (!values.note_date) {
        errors.note_date = "Choose the date of the note.";
    }

    if (
        values.bond_image &&
        values.bond_image.size > 0 &&
        !["image/jpeg", "image/png", "image/webp"].includes(values.bond_image.type)
    ) {
        errors.bond_image = "Image must be a JPEG, PNG, or WEBP file.";
    }

    return errors;
}

type SubmitResult = { ok: true } | { ok: false; error: string };

type NoteFormProps = {
    initialNote?: Note;
    submitLabel: string;
    onSubmit: (formData: FormData) => Promise<SubmitResult>;
};

export function NoteForm({ initialNote, submitLabel, onSubmit }: NoteFormProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const clearFieldError = (field: keyof FieldErrors) => {
        setFieldErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        clearFieldError("bond_image");
        const file = e.target.files?.[0] ?? null;
        setImagePreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return file ? URL.createObjectURL(file) : null;
        });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        const form = e.currentTarget;
        const formData = new FormData(form);

        const values: Values = {
            borrower_name: (formData.get("borrower_name") as string) ?? "",
            borrower_phone: (formData.get("borrower_phone") as string) ?? "",
            witness_name: (formData.get("witness_name") as string) ?? "",
            witness_phone: (formData.get("witness_phone") as string) ?? "",
            principal_amount: (formData.get("principal_amount") as string) ?? "",
            interest_rate: (formData.get("interest_rate") as string) ?? "",
            interest_type: (formData.get("interest_type") as string) ?? "",
            note_date: (formData.get("note_date") as string) ?? "",
            description: (formData.get("description") as string) ?? "",
            bond_image: (formData.get("bond_image") as File) ?? null,
        };

        const errors = validate(values);
        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        // Drop an empty file input — the browser still includes it in
        // FormData as a zero-byte file even when nothing was selected.
        if (values.bond_image && values.bond_image.size === 0) {
            formData.delete("bond_image");
        }

        setLoading(true);
        const result = await onSubmit(formData);
        setLoading(false);

        if (!result.ok) {
            setError(result.error);
            return;
        }

        if (imagePreview) URL.revokeObjectURL(imagePreview);
    };

    const inputClass = (hasError: boolean) =>
        `mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-600 outline-none transition focus:ring-1 ${
            hasError
                ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500"
        }`;

    const labelClass = "block text-sm font-medium text-zinc-300";
    const errorClass = "mt-1 text-xs text-red-400";

    return (
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor="borrower_name" className={labelClass}>
                        Borrower name
                    </label>
                    <input
                        id="borrower_name"
                        name="borrower_name"
                        type="text"
                        defaultValue={initialNote?.borrower_name}
                        onChange={() => clearFieldError("borrower_name")}
                        className={inputClass(!!fieldErrors.borrower_name)}
                    />
                    {fieldErrors.borrower_name && <p className={errorClass}>{fieldErrors.borrower_name}</p>}
                </div>

                <div>
                    <label htmlFor="borrower_phone" className={labelClass}>
                        Borrower phone
                    </label>
                    <input
                        id="borrower_phone"
                        name="borrower_phone"
                        type="tel"
                        defaultValue={initialNote?.borrower_phone}
                        onChange={() => clearFieldError("borrower_phone")}
                        className={inputClass(!!fieldErrors.borrower_phone)}
                    />
                    {fieldErrors.borrower_phone && <p className={errorClass}>{fieldErrors.borrower_phone}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor="witness_name" className={labelClass}>
                        Witness name
                    </label>
                    <input
                        id="witness_name"
                        name="witness_name"
                        type="text"
                        defaultValue={initialNote?.witness_name}
                        onChange={() => clearFieldError("witness_name")}
                        className={inputClass(!!fieldErrors.witness_name)}
                    />
                    {fieldErrors.witness_name && <p className={errorClass}>{fieldErrors.witness_name}</p>}
                </div>

                <div>
                    <label htmlFor="witness_phone" className={labelClass}>
                        Witness phone
                    </label>
                    <input
                        id="witness_phone"
                        name="witness_phone"
                        type="tel"
                        defaultValue={initialNote?.witness_phone}
                        onChange={() => clearFieldError("witness_phone")}
                        className={inputClass(!!fieldErrors.witness_phone)}
                    />
                    {fieldErrors.witness_phone && <p className={errorClass}>{fieldErrors.witness_phone}</p>}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                    <label htmlFor="principal_amount" className={labelClass}>
                        Principal amount (₹)
                    </label>
                    <input
                        id="principal_amount"
                        name="principal_amount"
                        type="number"
                        step="0.01"
                        min="0"
                        defaultValue={initialNote?.principal_amount}
                        onChange={() => clearFieldError("principal_amount")}
                        className={inputClass(!!fieldErrors.principal_amount)}
                    />
                    {fieldErrors.principal_amount && <p className={errorClass}>{fieldErrors.principal_amount}</p>}
                </div>

                <div>
                    <label htmlFor="interest_rate" className={labelClass}>
                        Interest rate
                    </label>
                    <input
                        id="interest_rate"
                        name="interest_rate"
                        type="number"
                        step="0.01"
                        min="0"
                        defaultValue={initialNote?.interest_rate}
                        onChange={() => clearFieldError("interest_rate")}
                        className={inputClass(!!fieldErrors.interest_rate)}
                    />
                    {fieldErrors.interest_rate && <p className={errorClass}>{fieldErrors.interest_rate}</p>}
                </div>
            </div>

            <div>
                <label htmlFor="interest_type" className={labelClass}>
                    Interest calculated as
                </label>
                <select
                    id="interest_type"
                    name="interest_type"
                    defaultValue={initialNote?.interest_type ?? ""}
                    onChange={() => clearFieldError("interest_type")}
                    className={inputClass(!!fieldErrors.interest_type)}
                >
                    <option value="" disabled>
                        Select...
                    </option>
                    {INTEREST_TYPE_OPTIONS.map((opt: { value: InterestType; label: string }) => (
                        <option key={opt.value} value={opt.value}>
                            {opt.label}
                        </option>
                    ))}
                </select>
                {fieldErrors.interest_type && <p className={errorClass}>{fieldErrors.interest_type}</p>}
            </div>

            <fieldset>
                <legend className={labelClass}>Members</legend>
                <div className="mt-2 flex flex-wrap gap-4">
                    {MEMBER_OPTIONS.map((member) => (
                        <label key={member} className="flex items-center gap-2 text-sm text-zinc-200">
                            <input
                                type="checkbox"
                                name="members"
                                value={member}
                                defaultChecked={initialNote?.members?.includes(member) ?? false}
                                className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 accent-indigo-500"
                            />
                            {member}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div>
                <label htmlFor="note_date" className={labelClass}>
                    Date of note
                </label>
                <input
                    id="note_date"
                    name="note_date"
                    type="date"
                    defaultValue={initialNote?.note_date}
                    onChange={() => clearFieldError("note_date")}
                    className={inputClass(!!fieldErrors.note_date)}
                />
                {fieldErrors.note_date && <p className={errorClass}>{fieldErrors.note_date}</p>}
            </div>

            <div>
                <label htmlFor="bond_image" className={labelClass}>
                    Bond image {initialNote ? "(leave blank to keep current)" : "(optional)"}
                </label>
                <input
                    id="bond_image"
                    name="bond_image"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className={`${inputClass(!!fieldErrors.bond_image)} file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-sm file:text-zinc-200`}
                />
                {fieldErrors.bond_image && <p className={errorClass}>{fieldErrors.bond_image}</p>}
                {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={imagePreview}
                        alt="Bond preview"
                        className="mt-2 h-24 w-24 rounded-lg border border-zinc-800 object-cover"
                    />
                ) : (
                    initialNote?.has_image && (
                        <AuthImage
                            path={API_ENDPOINTS.noteImage(initialNote.id)}
                            alt="Current bond image"
                            className="mt-2 h-24 w-24 rounded-lg border border-zinc-800 object-cover"
                        />
                    )
                )}
            </div>

            <div>
                <label htmlFor="description" className={labelClass}>
                    Notes (optional)
                </label>
                <textarea
                    id="description"
                    name="description"
                    rows={2}
                    defaultValue={initialNote?.description}
                    className={inputClass(false)}
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {loading ? "Saving..." : submitLabel}
            </button>

            {error && (
                <p role="alert" className="text-center text-sm text-red-400">
                    {error}
                </p>
            )}
        </form>
    );
}
