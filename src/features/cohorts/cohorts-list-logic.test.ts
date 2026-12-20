import { describe, expect, it } from "vitest";
import {
  applyCohortFilters,
  countActiveFilters,
  DEFAULT_COHORT_FILTERS,
  fuzzyMatch,
  getPageCount,
  paginate,
  searchCohorts,
  sortCohorts,
} from "./cohorts-list-logic";
import type { CohortListRow } from "./tutor-overview-query";

const ROWS: CohortListRow[] = [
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
    seats: "38 of 40",
    paidSeatsCount: 38,
    capacity: 40,
    pct: 95,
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

const FIXED_NOW = new Date("2026-12-09T12:00:00.000Z");

describe("F4 CohortsList search, sort, and filters", () => {
  it("matches empty and whitespace-only queries against everything", () => {
    expect(fuzzyMatch("", "UI/UX Bootcamp")).toBe(true);
    expect(fuzzyMatch("   ", "UI/UX Bootcamp")).toBe(true);
  });

  it("matches case-insensitive substrings and subsequences", () => {
    expect(fuzzyMatch("bootcamp", "UI/UX Bootcamp, Cohort 4")).toBe(true);
    expect(fuzzyMatch("uix", "UI/UX Bootcamp")).toBe(true);
    expect(fuzzyMatch("uber", "Über Design")).toBe(true);
    expect(fuzzyMatch("zzz", "UI/UX Bootcamp")).toBe(false);
  });

  it("searches across title and dates", () => {
    expect(searchCohorts(ROWS, "product").map((r) => r.id)).toEqual(["c2"]);
    expect(searchCohorts(ROWS, "uix").map((r) => r.id)).toEqual([
      "c1",
      "c3",
      "c4",
    ]);
    expect(searchCohorts(ROWS, "12 Jan").map((r) => r.id)).toEqual(["c3"]);
  });

  it("sorts by all 4 board options", () => {
    expect(sortCohorts(ROWS, "newest").map((r) => r.id)).toEqual([
      "c3",
      "c2",
      "c1",
      "c4",
    ]);
    expect(sortCohorts(ROWS, "oldest").map((r) => r.id)).toEqual([
      "c4",
      "c1",
      "c2",
      "c3",
    ]);
    expect(sortCohorts(ROWS, "learners").map((r) => r.id)).toEqual([
      "c4",
      "c1",
      "c2",
      "c3",
    ]);
    expect(sortCohorts(ROWS, "name-asc").map((r) => r.id)).toEqual([
      "c2",
      "c4",
      "c1",
      "c3",
    ]);
  });

  it("counts and applies popover filters", () => {
    expect(countActiveFilters(DEFAULT_COHORT_FILTERS)).toBe(0);
    expect(
      countActiveFilters({
        starts: "next-3-months",
        openSeats: true,
        needsAttention: false,
      })
    ).toBe(2);

    expect(
      applyCohortFilters(
        ROWS,
        { starts: "next-3-months", openSeats: false, needsAttention: false },
        FIXED_NOW
      ).map((r) => r.id)
    ).toEqual(["c3"]);

    expect(
      applyCohortFilters(
        ROWS,
        { starts: "started", openSeats: true, needsAttention: false },
        FIXED_NOW
      ).map((r) => r.id)
    ).toEqual(["c1", "c2", "c4"]);

    expect(
      applyCohortFilters(
        ROWS,
        { starts: "any", openSeats: false, needsAttention: true },
        FIXED_NOW
      ).map((r) => r.id)
    ).toEqual(["c2"]);
  });

  it("paginates five rows per page and computes page counts", () => {
    const many = Array.from({ length: 12 }, (_, i) => i + 1);
    expect(getPageCount(12, 5)).toBe(3);
    expect(getPageCount(0, 5)).toBe(1);
    expect(paginate(many, 1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(paginate(many, 2, 5)).toEqual([6, 7, 8, 9, 10]);
    expect(paginate(many, 3, 5)).toEqual([11, 12]);
    expect(paginate(many, 0, 5)).toEqual([1, 2, 3, 4, 5]);
  });
});
