export type NearYearInfo = {
    /** note_date + 1 year, as YYYY-MM-DD */
    anniversary: string;
    /** whole days from today to the anniversary; negative once past it */
    daysUntil: number;
    overdue: boolean;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

type YMD = { y: number; m: number; d: number };

function parseDate(value: string): YMD {
    const [y, m, d] = value.split("-").map(Number);
    return { y, m: m - 1, d };
}

// Adds whole months, clamping the day to the target month's last day
// (31 Jan + 1 month -> 28/29 Feb) so it never rolls into the next month.
function addMonths({ y, m, d }: YMD, months: number): YMD {
    const index = y * 12 + m + months;
    const ty = Math.floor(index / 12);
    const tm = index - ty * 12;
    const lastDay = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate();
    return { y: ty, m: tm, d: Math.min(d, lastDay) };
}

// Calendar-day number independent of timezone/DST.
function dayNumber({ y, m, d }: YMD): number {
    return Math.round(Date.UTC(y, m, d) / MS_PER_DAY);
}

function format({ y, m, d }: YMD): string {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/**
 * For an active note that is 11 or more months old, returns when its first
 * anniversary falls (and whether that has passed). Otherwise null.
 */
export function nearYearInfo(
    note: { note_date: string; is_completed: boolean },
    today: Date,
): NearYearInfo | null {
    if (note.is_completed) return null;

    const start = parseDate(note.note_date);
    const todayDay = dayNumber({ y: today.getFullYear(), m: today.getMonth(), d: today.getDate() });

    if (todayDay < dayNumber(addMonths(start, 11))) return null;

    const anniversary = addMonths(start, 12);
    const daysUntil = dayNumber(anniversary) - todayDay;

    return { anniversary: format(anniversary), daysUntil, overdue: daysUntil < 0 };
}

export function dueLabel(info: NearYearInfo): string {
    const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
    if (info.overdue) return `Overdue by ${plural(-info.daysUntil)}`;
    if (info.daysUntil === 0) return "Due today";
    return `Due in ${plural(info.daysUntil)}`;
}
