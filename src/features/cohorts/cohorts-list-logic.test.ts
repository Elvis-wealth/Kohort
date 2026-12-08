import { describe, expect, it } from "vitest";
import {
  filterCohortsBySeats,
  fuzzyMatch,
  searchCohorts,
  sortCohorts,
} from "./cohorts-list-logic";
import type { CohortListRow } from "./tutor-overview-query";

const ROWS: CohortListRow[] = [
  {
    id: "c1",
    title: "UI/UX Bootcamp, Cohort 4",
    dates: "3 Nov to 13 Dec",
    startsAtIso: "2026-11-03T00:00:00.000Z",
    status: "Enrolment closed",
    week: "Week 5 of 6",
    seats: "85 of 100",
    pct: 85,
    att: "—",
    rev: "—",
    next: "Tue 8 Dec, 7:00 PM",
    action: "Open",
    href: "/dashboard/cohorts/c1",
    groups: ["running"],
  },
  {
    id: "c2",
    title: "Product Design, Cohort 2",
    dates: "24 Nov to 2 Feb",
    startsAtIso: "2026-11-24T00:00:00.000Z",
    status: "Enrolment open",
    week: "Week 2 of 10",
    seats: "41 of 40",
    pct: 100,
    att: "—",
    rev: "—",
    next: "Sat 12 Dec, 10:00 AM",
    action: "Open",
    href: "/dashboard/cohorts/c2",
    groups: ["running", "open"],
  },
  {
    id: "c3",
    title: "UI/UX Bootcamp, Cohort 5",
    dates: "Starts 12 Jan",
    startsAtIso: "2027-01-12T00:00:00.000Z",
    status: "Draft",
    week: "Not started",
    seats: "0 of 100",
    pct: 0,
    att: "Not started",
    rev: "Not started",
    next: "Add a class schedule",
    action: "Edit",
    href: "/dashboard/cohorts/c3/edit",
    groups: ["draft"],
  },
  {
    id: "c4",
    title: "UI/UX Bootcamp, Cohort 3",
    dates: "1 Sep to 11 Oct",
    startsAtIso: "2026-09-01T00:00:00.000Z",
    status: "Ended",
    week: "6 of 6 weeks",
    seats: "92 of 100",
    pct: 92,
    att: "—",
    rev: "—",
    next: "Cohort ended",
    action: "Open",
    href: "/dashboard/cohorts/c4",
    groups: ["ended"],
  },
];

describe("F4 CohortsList search and sort", () => {
  it("matches empty and whitespace-only queries against everything", () => {
    expect(fuzzyMatch("", "UI/UX Bootcamp")).toBe(true);
    expect(fuzzyMatch("   ", "UI/UX Bootcamp")).toBe(true);
  });

  it("matches case-insensitive substrings", () => {
    expect(fuzzyMatch("bootcamp", "UI/UX Bootcamp, Cohort 4")).toBe(true);
  });

  it("fuzzy-matches subsequences across punctuation and case", () => {
    expect(fuzzyMatch("uix", "UI/UX Bootcamp")).toBe(true);
    expect(fuzzyMatch("cohort4", "UI/UX Bootcamp, Cohort 4")).toBe(true);
  });

  it("strips diacritics before matching", () => {
    expect(fuzzyMatch("uber", "Über Design")).toBe(true);
  });

  it("rejects non-matching queries", () => {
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

  it("sorts newest first by default", () => {
    expect(sortCohorts(ROWS, "newest").map((r) => r.id)).toEqual([
      "c3",
      "c2",
      "c1",
      "c4",
    ]);
  });

  it("sorts oldest first", () => {
    expect(sortCohorts(ROWS, "oldest").map((r) => r.id)).toEqual([
      "c4",
      "c1",
      "c2",
      "c3",
    ]);
  });

  it("sorts by title ascending", () => {
    expect(sortCohorts(ROWS, "title-asc").map((r) => r.id)).toEqual([
      "c2",
      "c4",
      "c1",
      "c3",
    ]);
  });

  it("sorts by seats percentage descending", () => {
    expect(sortCohorts(ROWS, "seats-desc").map((r) => r.id)).toEqual([
      "c2",
      "c4",
      "c1",
      "c3",
    ]);
  });

  it("filters cohorts by seat fill", () => {
    expect(filterCohortsBySeats(ROWS, "all").map((r) => r.id)).toEqual([
      "c1",
      "c2",
      "c3",
      "c4",
    ]);
    expect(filterCohortsBySeats(ROWS, "full").map((r) => r.id)).toEqual(["c2"]);
    expect(filterCohortsBySeats(ROWS, "near").map((r) => r.id)).toEqual([
      "c1",
      "c4",
    ]);
    expect(filterCohortsBySeats(ROWS, "space").map((r) => r.id)).toEqual([
      "c3",
    ]);
  });
});
