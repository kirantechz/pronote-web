# Note Members + "Nearing 1 year" Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a note record which of Kiran / Vinay / Dad it belongs to, and let the notes list filter active notes that are 11+ months old so they can be collected before/at the 1-year mark.

**Architecture:** Backend (`/Users/kiranbandla/kiran/pronote-backend`, Go, pgx stdlib, goose) gets a `members TEXT[]` column carried through create/update/list/detail and the update log diff. Frontend (`/Users/kiranbandla/kiran/pronote-web`, Next 16, React Query) adds checkboxes to the shared `NoteForm`, member chips on list/detail, and a client-side "Nearing 1 year" filter backed by a small pure date module.

**Tech Stack:** Go 1.26 + `go test`; Next.js 16.3.5 / React 19 / Tailwind; `node --test` (Node 26 strips TS types natively) for the pure date module. Neither repo has a test runner today; this plan adds none beyond these.

**Spec:** `pronote-web/docs/superpowers/specs/2026-12-15-members-and-near-year-filter-design.md`

## Global Constraints

- Member names are exactly `Kiran`, `Vinay`, `Dad` (this casing), canonical order Kiran, Vinay, Dad.
- A note may have zero, one, two or three members; existing notes have none (no backfill).
- Filter window: active (not completed) notes with `note_date` >= 11 months ago; stays on after 12 months, labelled overdue. Sorted by anniversary date ascending.
- Anniversary = `note_date` + 1 year.
- `pronote-web/AGENTS.md`: Next.js here has breaking changes; read the relevant guide in `node_modules/next/dist/docs/` before changing Next-specific code. (This plan only touches client components/plain TS, so likely nothing to read — confirm.)
- Follow existing style: web files use 4-space indent and Tailwind zinc/indigo classes; Go uses `http.Error` + `log.Printf` patterns in `notes.go`.
- Do not commit unless the user asks; "Commit" steps below are to be performed only after the user says so (or skipped).

## Review Focus

- Create/edit submitted with no member ticked: must succeed with `members` = `[]` (never `null` in JSON).
- Unknown member (`members=Bob`) or lowercase (`kiran`): backend returns 400, does not store.
- Duplicate member values (`Kiran`, `Kiran`): stored once.
- Editing an old note (no members) and ticking none: no spurious "members" entry in the update log.
- Boundary: a note dated exactly 11 months ago is included; one dated 10 months 29 days ago is excluded.
- Completed note older than 11 months: excluded from the filter.
- Note dated 31 Jan / 29 Feb: month arithmetic must not roll into the wrong month.
- Note older than a year: shown as "Overdue", still in filter.

---

### Task 1: Backend — members column and API

**Repo:** `/Users/kiranbandla/kiran/pronote-backend`

**Files:**
- Create: `migrations/20261215100000_add_members_to_notes.sql`
- Modify: `notes.go` (`Note`, `noteFields`, `parseNoteFields`, `diffNoteFields`, create/list/detail/update handlers)
- Create: `notes_members_test.go`

**Interfaces:**
- Produces (JSON, consumed by Task 2): every note object in list/detail/create responses has `"members": string[]` (empty array, never null), values from `Kiran|Vinay|Dad` in canonical order. Create/update accept repeated multipart form field `members`.
- Produces (Go): `func parseMembers(values []string) ([]string, string)` — trims, rejects any value not in the allowed set (returns error message), dedupes, returns canonical order, returns non-nil empty slice when input is empty.

- [ ] **Step 1: Write failing tests** in `notes_members_test.go` (package `main`):
  - `TestParseMembers`: `nil` → `[]string{}`, "" ; `["Dad","Kiran","Kiran"]` → `["Kiran","Dad"]`; `[" Vinay "]` → `["Vinay"]`; `["Bob"]` → non-empty error message; `["kiran"]` → non-empty error message.
  - `TestDiffNoteFieldsMembers`: two `noteFields` equal except `Members` `[]` vs `["Kiran","Dad"]` → diff contains `members: none → Kiran, Dad`; identical members (both empty) → diff is `""`.
- [ ] **Step 2: Run** `cd /Users/kiranbandla/kiran/pronote-backend && go test ./... -run 'Members' -v` — expect compile failure (`parseMembers` / `Members` undefined).
- [ ] **Step 3: Implement** in `notes.go`: add `Members []string` to `noteFields` and `` `json:"members"` `` to `Note`; implement `parseMembers` using an `allowedMembers` ordered slice; call it from `parseNoteFields` with `r.Form["members"]` (return its error message as the validation message); extend `diffNoteFields` with a `members: <old|none> → <new|none>` part (comma-joined) emitted only when the slices differ.
- [ ] **Step 4: Run** same command — expect PASS. Also `go vet ./...`.
- [ ] **Step 5: Migration** `20261215100000_add_members_to_notes.sql`: goose Up `ALTER TABLE notes ADD COLUMN members TEXT[] NOT NULL DEFAULT '{}';`, Down drops the column. Match the `-- +goose Up/Down` format of existing files.
- [ ] **Step 6: Wire into handlers.** Create: add `members` to the INSERT (pass `fields.Members` as a `[]string`; pgx stdlib encodes it as `text[]`) and to the returned `Note`. Update: add `members` to both UPDATE statements and to the "old" SELECT/Scan (read `old.Members`). List/detail: select `to_json(members)` and scan into `[]byte`, then `json.Unmarshal` into `n.Members` (avoids pgx array-scan quirks); ensure `n.Members` is `[]string{}` not nil when empty. Put the unmarshal in one small helper used by both handlers.
- [ ] **Step 7: Verify against a real database.** If a Postgres `DATABASE_URL` is available: run `go tool goose -dir migrations postgres "$DATABASE_URL" up`, start the server, and with `curl` (auth token from login) create a note with `-F members=Kiran -F members=Dad` and confirm list + detail return `"members":["Kiran","Dad"]`; create one with no members → `[]`; `-F members=Bob` → 400. If no database is available, say so explicitly in the report — the SQL path is then unverified.
- [ ] **Step 8: Commit** (only when user says so): `git add migrations notes.go notes_members_test.go && git commit -m "add members to notes"`.

---

### Task 2: Frontend — members checkboxes, chips, types

**Repo:** `/Users/kiranbandla/kiran/pronote-web`

**Files:**
- Modify: `lib/types.ts`, `components/note-form.tsx`, `app/notes/page.tsx` (chips in list row only), `app/notes/[id]/page.tsx` (chips on detail)
- Create: `components/ui/member-chips.tsx`

**Interfaces:**
- Consumes: Task 1 JSON `members: string[]`.
- Produces: in `lib/types.ts`: `export type Member = "Kiran" | "Vinay" | "Dad"`; `export const MEMBER_OPTIONS: Member[] = ["Kiran", "Vinay", "Dad"]`; `Note.members: Member[]`. In `components/ui/member-chips.tsx`: `export function MemberChips({ members }: { members: Member[] })` — renders nothing when empty, else small rounded indigo chips.

- [ ] **Step 1: Types.** Add the above to `lib/types.ts`.
- [ ] **Step 2: Form.** In `components/note-form.tsx` add a "Members" field group (label + three `<input type="checkbox" name="members" value={m}>`, one per `MEMBER_OPTIONS`, `defaultChecked={initialNote?.members?.includes(m)}`) placed after the interest-type field. No validation (optional). Because `handleSubmit` builds `FormData(form)` and passes it straight to `onSubmit`, ticked boxes are sent as repeated `members` parts automatically — confirm by reading `handleSubmit` and the code in `lib/queries.ts` / `app/notes/actions.ts` that nothing rebuilds the FormData field-by-field; if something does, forward `members` there too.
- [ ] **Step 3: Chips component and placement.** Create `MemberChips`; render it under the phone line in each list row (`app/notes/page.tsx`, inside the `min-w-0 flex-1` block) and under the title on the detail page (`app/notes/[id]/page.tsx`, near line 104).
- [ ] **Step 4: Verify.** `cd /Users/kiranbandla/kiran/pronote-web && npx tsc --noEmit && npm run lint` — expect no errors. Then run backend (Task 1) + `npm run dev`, open the app, create a note ticking Kiran + Dad, confirm chips appear on list and detail; edit it, untick Dad, save, confirm chip removed and the activity log shows `members: Kiran, Dad → Kiran`. Report honestly if the UI could not be exercised.
- [ ] **Step 5: Commit** (only when user says so).

---

### Task 3: Near-1-year date logic (pure module + tests)

**Repo:** `/Users/kiranbandla/kiran/pronote-web`

**Files:**
- Create: `lib/near-year.ts`, `lib/near-year.test.ts`

**Interfaces:**
- Produces (consumed by Task 4):
  - `export type NearYearInfo = { anniversary: string; daysUntil: number; overdue: boolean }` (`anniversary` is `YYYY-MM-DD`; `daysUntil` negative when overdue)
  - `export function nearYearInfo(note: { note_date: string; is_completed: boolean }, today: Date): NearYearInfo | null` — `null` when the note is completed or its age is under 11 months; otherwise the info. All math on calendar dates in local time (parse `YYYY-MM-DD` manually; do not use `new Date(string)` which is UTC).
  - `export function dueLabel(info: NearYearInfo): string` — `"Overdue by N days"` when overdue, `"Due today"` when 0, `"Due in N days"` (singular `1 day`) otherwise.

- [ ] **Step 1: Write failing tests** (`node:test` + `node:assert/strict`, import `./near-year.ts`), with `today = new Date(2026, 11, 15)` (15 Dec 2026):
  - note_date `2026-01-15` (11 months) → not null, anniversary `2027-01-15`, daysUntil 31, overdue false.
  - `2026-01-16` (10 months 29 days) → null.
  - `2025-12-15` (exactly 12 months) → daysUntil 0, overdue false, label `Due today`.
  - `2025-12-14` → overdue true, daysUntil -1, label `Overdue by 1 day`.
  - completed note dated `2025-01-01` → null.
  - note_date `2026-01-31` with today `2026-12-31` → not null (11 months, month-end handled); note_date `2024-02-29` → anniversary `2025-02-28` (day clamped to month end, same rule as the +11 months arithmetic).
- [ ] **Step 2: Run** `node --test lib/near-year.test.ts` — expect FAIL (module missing).
- [ ] **Step 3: Implement** both functions. Age test: window starts when `today >= note_date + 11 months`, computing "+11 months" by adding to year/month and clamping the day to the target month's last day.
- [ ] **Step 4: Run** same command — expect all PASS. Also `npx tsc --noEmit`.
- [ ] **Step 5: Commit** (only when user says so).

---

### Task 4: Notes list — "Nearing 1 year" filter and labels

**Repo:** `/Users/kiranbandla/kiran/pronote-web`

**Files:**
- Modify: `app/notes/page.tsx`

**Interfaces:**
- Consumes: `nearYearInfo`, `dueLabel` from Task 3; `MemberChips` already placed in Task 2.

- [ ] **Step 1: Extend filter type.** `type StatusFilter = "all" | "active" | "completed" | "near_year"`; add `{ value: "near_year", label: "Nearing 1 year" }` to `STATUS_FILTER_OPTIONS`.
- [ ] **Step 2: Filter + sort.** In the `filteredNotes` memo, when `statusFilter === "near_year"` keep only notes where `nearYearInfo(note, today)` is non-null (search box still applies), then sort ascending by that info's `daysUntil`. Compute `today` once per memo run (`new Date()`).
- [ ] **Step 3: Label on cards.** For any non-completed note where `nearYearInfo` is non-null (in every filter view, not only this one), show `dueLabel(info)` as a small amber chip (red when `overdue`) in the row, reusing the existing chip styling approach near the "Completed" chip; on narrow screens it may sit under the phone line next to the member chips.
- [ ] **Step 4: Empty state.** When this filter is active and matches nothing, the existing "No notes match your search or filter." message is acceptable; no new copy.
- [ ] **Step 5: Verify.** `npx tsc --noEmit && npm run lint && npm run build` — expect success. In the running app: create notes dated ~today, ~11 months ago, ~13 months ago, plus one completed 13 months ago; confirm the filter shows only the 11-month and 13-month active ones, 13-month first with "Overdue by N days", and the completed one absent. Report honestly if the UI could not be exercised.
- [ ] **Step 6: Commit** (only when user says so).

---

## Self-review

- Spec coverage: members column/API/diff (T1), checkboxes in create+edit via shared `NoteForm` (T2), chips on list+detail (T2), filter from 11 months incl. overdue and ordering and labels (T3, T4), non-goals untouched.
- Type consistency: `Member`, `MEMBER_OPTIONS`, `Note.members`, `nearYearInfo`, `dueLabel`, `NearYearInfo` named identically across tasks.
- Cross-repo order: Task 1 must ship/deploy before Task 2 is useful against production; against an old backend the form sends an extra `members` field that is ignored and `note.members` is undefined — `MemberChips` and the form's `defaultChecked` must tolerate undefined (`members ?? []`).
