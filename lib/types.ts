export type registerFormData = {
    name: string;
    email: string;
    password: string;
    phone: string;
}

export type User = {
    id: number;
    name: string;
    email: string;
    phone: string;
    age: number;
    avatar_url: string;
};

export type AuthResponse = {
    message: string;
    token: string;
    user: User;
};

export type InterestType = "monthly_per_hundred" | "yearly_per_hundred" | "percentage";

export const INTEREST_TYPE_OPTIONS: { value: InterestType; label: string }[] = [
    { value: "monthly_per_hundred", label: "Per month, per ₹100" },
    { value: "yearly_per_hundred", label: "Per year, per ₹100" },
    { value: "percentage", label: "Percentage" },
];

export type Member = "Kiran" | "Vinay" | "Dad";

export const MEMBER_OPTIONS: Member[] = ["Kiran", "Vinay", "Dad"];

export type Note = {
    id: number;
    borrower_name: string;
    borrower_phone: string;
    witness_name: string;
    witness_phone: string;
    principal_amount: number;
    interest_rate: number;
    interest_type: InterestType;
    note_date: string;
    description: string;
    members: Member[];
    has_image: boolean;
    is_completed: boolean;
    completed_at: string | null;
    created_at: string;
    updated_at: string;
};

export type PaymentType = "interest" | "principal";

export const PAYMENT_TYPE_OPTIONS: { value: PaymentType; label: string }[] = [
    { value: "interest", label: "Interest" },
    { value: "principal", label: "Principal" },
];

export type LogType = "created" | "updated" | "completed" | "reactivated" | "payment";

export type NoteLog = {
    id: number;
    log_type: LogType;
    detail: string;
    amount: number | null;
    payment_type: PaymentType | null;
    paid_on: string | null;
    created_at: string;
};

export type NoteDetail = Note & {
    logs: NoteLog[];
    total_interest_paid: number;
    total_principal_paid: number;
    principal_remaining: number;
    interest_earned_so_far: number;
};

export type DashboardSummary = {
    outstanding_principal: number;
    interest_earned_so_far: number;
    total_interest_received: number;
    active_bond_count: number;
    completed_bond_count: number;
};