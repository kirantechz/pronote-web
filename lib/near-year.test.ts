import { test } from "node:test";
import assert from "node:assert/strict";
import { dueLabel, nearYearInfo } from "./near-year.ts";

const today = new Date(2026, 11, 15); // 15 Dec 2026
const active = (note_date: string) => ({ note_date, is_completed: false });

test("note exactly 11 months old is included with days until anniversary", () => {
    const info = nearYearInfo(active("2026-01-15"), today);
    assert.deepEqual(info, { anniversary: "2027-01-15", daysUntil: 31, overdue: false });
});

test("note 10 months 29 days old is excluded", () => {
    assert.equal(nearYearInfo(active("2026-01-16"), today), null);
});

test("note exactly 12 months old is due today, not overdue", () => {
    const info = nearYearInfo(active("2025-12-15"), today);
    assert.ok(info);
    assert.equal(info.daysUntil, 0);
    assert.equal(info.overdue, false);
    assert.equal(dueLabel(info), "Due today");
});

test("note one day past 12 months is overdue by 1 day", () => {
    const info = nearYearInfo(active("2025-12-14"), today);
    assert.ok(info);
    assert.equal(info.daysUntil, -1);
    assert.equal(info.overdue, true);
    assert.equal(dueLabel(info), "Overdue by 1 day");
});

test("completed note is excluded even when older than a year", () => {
    assert.equal(nearYearInfo({ note_date: "2025-01-01", is_completed: true }, today), null);
});

test("month-end note: 31 Jan note is 11 months old on 31 Dec", () => {
    const info = nearYearInfo(active("2026-01-31"), new Date(2026, 11, 31));
    assert.ok(info);
    assert.equal(info.anniversary, "2027-01-31");
});

test("month-end note: 31 Jan note is not yet 11 months old on 30 Dec", () => {
    assert.equal(nearYearInfo(active("2026-01-31"), new Date(2026, 11, 30)), null);
});

test("leap day note anniversary clamps to 28 Feb", () => {
    const info = nearYearInfo(active("2024-02-29"), new Date(2025, 1, 28));
    assert.ok(info);
    assert.equal(info.anniversary, "2025-02-28");
    assert.equal(info.daysUntil, 0);
});

test("dueLabel pluralises days", () => {
    assert.equal(dueLabel({ anniversary: "2027-01-01", daysUntil: 1, overdue: false }), "Due in 1 day");
    assert.equal(dueLabel({ anniversary: "2027-01-01", daysUntil: 31, overdue: false }), "Due in 31 days");
    assert.equal(dueLabel({ anniversary: "2025-01-01", daysUntil: -5, overdue: true }), "Overdue by 5 days");
});
