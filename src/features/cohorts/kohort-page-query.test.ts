import { describe, expect, it } from "vitest";
import {
  formatClassScheduleSummary,
  parseCurriculumWeeks,
  resolveKohortPageState,
} from "./kohort-page-query";

const NOW = new Date("2026-12-10T12:00:00.000Z");
const FUTURE = new Date("2027-02-20T12:00:00.000Z");
const PAST = new Date("2026-10-11T12:00:00.000Z");

describe("F5/F6 Public Kohort Page state and formatting", () => {
  it("resolves all public Kohort Page states accurately", () => {
    expect(resolveKohortPageState("DRAFT", 0, 100, FUTURE, NOW)).toBe(
      "not-found"
    );
    expect(resolveKohortPageState("OPEN", 62, 100, FUTURE, NOW)).toBe("open");
    expect(resolveKohortPageState("OPEN", 100, 100, FUTURE, NOW)).toBe(
      "sold-out"
    );
    expect(resolveKohortPageState("OPEN", 101, 100, FUTURE, NOW)).toBe(
      "sold-out"
    );
    expect(resolveKohortPageState("CLOSED", 50, 100, FUTURE, NOW)).toBe(
      "closed"
    );
    expect(resolveKohortPageState("OPEN", 50, 100, PAST, NOW)).toBe("closed");
    expect(resolveKohortPageState("PAUSED", 50, 100, FUTURE, NOW)).toBe(
      "paused"
    );
    expect(resolveKohortPageState("CANCELLED", 50, 100, FUTURE, NOW)).toBe(
      "cancelled"
    );
  });

  it("parses curriculum outline lines into week items", () => {
    const items = parseCurriculumWeeks(
      "Week 1: Research\nWeek 2: Personas\n3. Journey maps"
    );
    expect(items).toEqual([
      { week: "Week 1", topic: "Research" },
      { week: "Week 2", topic: "Personas" },
      { week: "Week 3", topic: "Journey maps" },
    ]);
  });

  it("summarizes live class days and WAT time", () => {
    const summary = formatClassScheduleSummary([
      { startsAt: new Date("2027-01-12T18:00:00.000Z") }, // Tue 7 PM WAT
      { startsAt: new Date("2027-01-14T18:00:00.000Z") }, // Thu 7 PM WAT
    ]);
    expect(summary).toBe("Tue and Thu, 7 PM WAT");
  });
});
