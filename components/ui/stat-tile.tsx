export type StatAccent = "blue" | "emerald" | "amber" | "indigo" | "teal";

const ACCENT_STYLES: Record<StatAccent, { icon: string; glow: string }> = {
    blue: { icon: "bg-sky-500/15 text-sky-400", glow: "from-sky-500/10" },
    emerald: { icon: "bg-emerald-500/15 text-emerald-400", glow: "from-emerald-500/10" },
    amber: { icon: "bg-amber-500/15 text-amber-400", glow: "from-amber-500/10" },
    indigo: { icon: "bg-indigo-500/15 text-indigo-400", glow: "from-indigo-500/10" },
    teal: { icon: "bg-teal-500/15 text-teal-400", glow: "from-teal-500/10" },
};

type StatTileProps = {
    label: string;
    value: string;
    loading?: boolean;
    accent: StatAccent;
    icon: React.ReactNode;
};

export function StatTile({ label, value, loading = false, accent, icon }: StatTileProps) {
    const style = ACCENT_STYLES[accent];

    return (
        <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 p-5">
            <div
                aria-hidden
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${style.glow} to-transparent opacity-60`}
            />
            <div className="relative">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${style.icon}`}>
                    {icon}
                </div>
                <p className="mt-3 text-sm text-zinc-400">{label}</p>
                {loading ? (
                    <div className="mt-2 h-7 w-24 animate-pulse rounded bg-zinc-800" />
                ) : (
                    <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
                )}
            </div>
        </div>
    );
}
