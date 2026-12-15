# Note members + "Nearing 1 year" filter — short design

Approved by user 2026-12-15.

## Intent
Record whose money is behind each note (Kiran, Vinay, Dad) and surface notes
close to their 1-year mark so the money can be collected on time.

## Goals
- Create/edit note form: "Members" checkboxes (Kiran, Vinay, Dad), zero or more.
- Members persisted by backend (pronote-backend), shown as chips on list + detail.
- Notes list: "Nearing 1 year" filter beside All / Active / Completed.

## Non-goals
- Per-member amounts/splits, member management, filtering by member.
- Backend-side filtering (computed client-side from note_date).

## Decisions
- Backend: new column `members TEXT[] NOT NULL DEFAULT '{}'` on notes (new goose
  migration); only Kiran/Vinay/Dad accepted; create/update take repeated `members`
  form field; returned in list + detail; change recorded in the update log diff.
- Filter: active notes only; window starts when note_date is >= 11 months old and
  stays on after 12 months (shown as overdue). Sorted by anniversary date,
  soonest/most overdue first. Cards get "Due in N days" / "Overdue" label.
- Existing notes get empty members; no backfill.

## Approaches considered
1. `members TEXT[]` column (chosen): smallest change, fits fixed 3-name set.
2. Join table notes_members: over-built for three fixed names.
3. Frontend-only (localStorage): loses data across devices; rejected.

## Open / builder's calls
- Anniversary = note_date + 1 year (Feb 29 -> Feb 28/Mar 1 per JS Date handling).
