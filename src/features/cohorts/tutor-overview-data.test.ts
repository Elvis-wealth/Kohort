import { describe, expect, it } from "vitest";
import { getSeatFillPercent } from "./tutor-overview-data";

describe("F18 Tutor overview helpers", () => {
  it("computes seat fill percentages and clamps over-capacity cohorts to 100%", () => {
    expect(getSeatFillPercent(85, 100)).toBe(85);
    expect(getSeatFillPercent(41, 40)).toBe(100);
    expect(getSeatFillPercent(0, 50)).toBe(0);
    expect(getSeatFillPercent(10, 0)).toBe(0);
  });
});
