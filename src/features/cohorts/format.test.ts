import { describe, expect, it } from "vitest";
import {
  formatNairaFromKobo,
  formatWatDate,
  formatWatDateTime,
} from "./format";

describe("F4/F15 Tutor dashboard formatting", () => {
  it("formats whole kobo amounts as Naira without decimals", () => {
    expect(formatNairaFromKobo(0)).toBe("₦0");
    expect(formatNairaFromKobo(8000000)).toBe("₦80,000");
    expect(formatNairaFromKobo(15000000)).toBe("₦150,000");
  });

  it("preserves non-zero kobo digits and handles negative amounts", () => {
    expect(formatNairaFromKobo(15000050)).toBe("₦150,000.50");
    expect(formatNairaFromKobo(9905)).toBe("₦99.05");
    expect(formatNairaFromKobo(-650000)).toBe("-₦6,500");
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
