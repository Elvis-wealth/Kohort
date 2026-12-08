import { describe, expect, it } from "vitest";
import {
  formatPositiveCount,
  formatTutorName,
  getTutorInitials,
  hasRailIndicator,
} from "./tutor-sidebar-data";

describe("F18 TutorSidebar data and count rules", () => {
  it("hides zero, negative, or missing counts and formats positive counts", () => {
    expect(formatPositiveCount(0)).toBeNull();
    expect(formatPositiveCount(-2)).toBeNull();
    expect(formatPositiveCount(undefined)).toBeNull();
    expect(formatPositiveCount(4)).toBe("4");
    expect(formatPositiveCount(23)).toBe("23");
  });

  it("shows rail indicator dots only for non-zero counts or active class chips", () => {
    expect(hasRailIndicator("cohorts", { cohorts: 0, submissions: 23 })).toBe(
      false
    );
    expect(
      hasRailIndicator("submissions", { cohorts: 0, submissions: 23 })
    ).toBe(true);
    expect(hasRailIndicator("classes", { nextClassChip: "Tue 7 PM" })).toBe(
      true
    );
    expect(hasRailIndicator("classes", { nextClassChip: "   " })).toBe(false);
    expect(hasRailIndicator("earnings", { cohorts: 4 })).toBe(false);
  });

  it("formats tutor names and initials cleanly", () => {
    expect(formatTutorName("Tobi Adeyemi")).toBe("Tobi Adeyemi");
    expect(formatTutorName("elvis.okolo@example.com")).toBe("Elvis Okolo");
    expect(getTutorInitials("Tobi Adeyemi")).toBe("TA");
    expect(getTutorInitials("elvis.okolo@example.com")).toBe("EO");
  });
});
