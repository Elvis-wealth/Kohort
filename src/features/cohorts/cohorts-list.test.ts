import { describe, expect, it } from "vitest";
import { filterCohortsByTab, getCohortTabCounts } from "./cohorts-list";
import type { CohortListRow } from "./tutor-overview-query";

const SAMPLE_ROWS: CohortListRow[] = [
  {
    id: "c1",
    title: "UI/UX Bootcamp, Cohort 4",
    dates: "3 Nov to 13 Dec",
    startsAtIso: "2026-11-03T12:00:00.000Z",
    status: "Enrolment closed",
    week: "Week 5 of 6",
    seats: "85 of 100",
    paidSeatsCount: 85,
    capacity: 100,
    pct: 85,
    att: "—",
    rev: "—",
    next: "Tue 8 Dec, 7:00 PM",
    needsAttention: false,
    action: "Open",
    href: "/dashboard/cohorts/c1",
    groups: ["running"],
  },
  {
    id: "c2",
    title: "Product Design, Cohort 2",
    dates: "24 Nov to 2 Feb",
    startsAtIso: "2026-11-24T12:00:00.000Z",
    status: "Enrolment open",
    week: "Week 2 of 10",
    seats: "41 of 40",
    paidSeatsCount: 41,
    capacity: 40,
    pct: 100,
    att: "—",
    rev: "—",
    next: "Sat 12 Dec, 10:00 AM",
    needsAttention: true,
    action: "Open",
    href: "/dashboard/cohorts/c2",
    groups: ["running", "open"],
  },
  {
    id: "c3",
    title: "UI/UX Bootcamp, Cohort 5",
    dates: "Starts 12 Jan",
    startsAtIso: "2027-01-12T12:00:00.000Z",
    status: "Draft",
    week: "Not started",
    seats: "0 of 100",
    paidSeatsCount: 0,
    capacity: 100,
    pct: 0,
    att: "Not started",
    rev: "Not started",
    next: "Add a class schedule",
    needsAttention: false,
    action: "Edit",
    href: "/dashboard/cohorts/c3/edit",
    groups: ["draft"],
  },
  {
    id: "c4",
    title: "UI/UX Bootcamp, Cohort 3",
    dates: "1 Sep to 11 Oct",
    startsAtIso: "2026-09-01T12:00:00.000Z",
    status: "Ended",
    week: "6 of 6 weeks",
    seats: "92 of 100",
    paidSeatsCount: 92,
    capacity: 100,
    pct: 92,
    att: "—",
    rev: "—",
    next: "Cohort ended",
    needsAttention: false,
    action: "Open",
    href: "/dashboard/cohorts/c4",
    groups: ["ended"],
  },
];

describe("F4 CohortsList tab filters", () => {
  it("computes counts for all five tabs", () => {
    expect(getCohortTabCounts(SAMPLE_ROWS)).toEqual({
      all: 4,
      running: 2,
      open: 1,
      draft: 1,
      ended: 1,
    });
  });

  it("filters rows accurately by selected tab", () => {
    expect(filterCohortsByTab(SAMPLE_ROWS, "all")).toHaveLength(4);
    expect(filterCohortsByTab(SAMPLE_ROWS, "running").map((r) => r.id)).toEqual(
      ["c1", "c2"]
    );
    expect(filterCohortsByTab(SAMPLE_ROWS, "open").map((r) => r.id)).toEqual([
      "c2",
    ]);
    expect(filterCohortsByTab(SAMPLE_ROWS, "draft").map((r) => r.id)).toEqual([
      "c3",
    ]);
    expect(filterCohortsByTab(SAMPLE_ROWS, "ended").map((r) => r.id)).toEqual([
      "c4",
    ]);
  });
});
