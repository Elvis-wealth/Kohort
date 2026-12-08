import { describe, expect, it } from "vitest";
import { clampPercent } from "./progress-bar";

describe("F28 ProgressBar percentage clamping", () => {
  it("clamps percentages into the 0 to 100 range and rounds integers", () => {
    expect(clampPercent(-10)).toBe(0);
    expect(clampPercent(69.6)).toBe(70);
    expect(clampPercent(120)).toBe(100);
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});
