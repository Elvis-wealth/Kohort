import { describe, expect, it } from "vitest";
import { canAccessDashboard } from "./guard";

describe("F12 Dashboard access guard", () => {
  it("denies unauthenticated users (null)", () => {
    expect(canAccessDashboard(null)).toBe(false);
  });

  it("allows authenticated users with an permitted role and denies disallowed roles", () => {
    const tutor = {
      id: "u1",
      email: "tutor@example.com",
      role: "TUTOR" as const,
    };
    const ta = { id: "u2", email: "ta@example.com", role: "TA" as const };

    expect(canAccessDashboard(tutor)).toBe(true);
    expect(canAccessDashboard(ta, ["TUTOR", "ADMIN"])).toBe(false);
  });
});
