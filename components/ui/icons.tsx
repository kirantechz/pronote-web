type IconProps = {
    className?: string;
};

const base = "h-5 w-5";

export function BanknoteIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <rect x="2.5" y="6" width="19" height="12" rx="2" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M5.5 9v0M18.5 15v0" strokeLinecap="round" />
        </svg>
    );
}

export function TrendingUpIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path d="M3 16l6-6 4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 5h7v7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function InboxDownIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path d="M3 13V7a2 2 0 012-2h14a2 2 0 012 2v6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 13h5l2 2h4l2-2h5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M3 13v4a2 2 0 002 2h14a2 2 0 002-2v-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function DocumentIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path d="M6 3h8l4 4v14a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M14 3v4h4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 13h8M8 17h5" strokeLinecap="round" />
        </svg>
    );
}

export function BadgeCheckIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path
                d="M12 2l2.2 1.3 2.5-.3 1.2 2.2 2.2 1.2-.3 2.5L21 11l-1.2 2.2.3 2.5-2.2 1.2-1.2 2.2-2.5-.3L12 20l-2.2-1.2-2.5.3-1.2-2.2-2.2-1.2.3-2.5L3 11l1.2-2.2-.3-2.5 2.2-1.2 1.2-2.2 2.5.3L12 2z"
                strokeLinejoin="round"
            />
            <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function ChevronRightIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

export function CalendarIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <rect x="3.5" y="5" width="17" height="16" rx="2" />
            <path d="M3.5 9.5h17M8 3v4M16 3v4" strokeLinecap="round" />
        </svg>
    );
}

export function UsersIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <circle cx="9" cy="8" r="3" />
            <path d="M3.5 20a5.5 5.5 0 0111 0" strokeLinecap="round" />
            <path d="M15.5 8a2.8 2.8 0 010 5.6M17.5 20a5 5 0 00-4-4.9" strokeLinecap="round" />
        </svg>
    );
}

export function SearchIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M20 20l-4.3-4.3" strokeLinecap="round" />
        </svg>
    );
}

export function XIcon({ className = base }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className={className}>
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
    );
}
