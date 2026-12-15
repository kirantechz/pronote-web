import { Member } from "@/lib/types";

export function MemberChips({ members }: { members?: Member[] }) {
    if (!members || members.length === 0) return null;

    return (
        <div className="mt-1 flex flex-wrap gap-1">
            {members.map((member) => (
                <span
                    key={member}
                    className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-xs font-medium text-indigo-300"
                >
                    {member}
                </span>
            ))}
        </div>
    );
}
