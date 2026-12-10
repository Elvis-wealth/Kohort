import { describe, expect, it } from "vitest";
import { formatNaira, formatWatDate, formatWatDateTime } from "./format";

describe("F4/F15 Tutor dashboard formatting", () => {
  it("formats whole naira amounts with thousand separators", () => {
    expect(formatNaira(0)).toBe("₦0");
    expect(formatNaira(80000)).toBe("₦80,000");
    expect(formatNaira(150000)).toBe("₦150,000");
  });

  it("handles negative amounts", () => {
    expect(formatNaira(-6500)).toBe("-₦6,500");
  });

  it("formats UTC timestamps in WAT (UTC+1)", () => {
    expect(formatWatDateTime("2027-01-05T17:00:00.000Z")).toBe(
      "Tue 5 Jan · 6:00 PM WAT"
    );
    expect(formatWatDateTime(new Date("2027-01-05T23:30:00.000Z"))).toBe(
      "Wed 6 Jan · 12:30 AM WAT"
    );
  });

  it("formats UTC dates as WAT calendar dates", () => {
    expect(formatWatDate("2027-01-05T10:00:00.000Z")).toBe("5 Jan 2027");
    expect(formatWatDate("2027-01-05T23:30:00.000Z")).toBe("6 Jan 2027");
  });
});
