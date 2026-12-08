import { describe, expect, it } from "vitest";
import { canAccessDashboard } from "./guard";

describe("F12 Dashboard access guard", () => {
  it("denies unauthenticated users (null)", () => {
    expect(canAccessDashboard(null)).toBe(false);
    expect(canAccessDashboard(null, ["TUTOR"])).toBe(false);
  });

  it("allows TUTOR accounts on the tutor dashboard", () => {
    const tutor = {
      id: "u1",
      email: "tutor@example.com",
      role: "TUTOR" as const,
    };

    expect(canAccessDashboard(tutor, ["TUTOR"])).toBe(true);
  });

  it("denies TA, LEARNER, and ADMIN accounts on the tutor-only dashboard", () => {
    const ta = { id: "u2", email: "ta@example.com", role: "TA" as const };
    const learner = {
      id: "u3",
      email: "learner@example.com",
      role: "LEARNER" as const,
    };
    const admin = {
      id: "u4",
      email: "admin@example.com",
      role: "ADMIN" as const,
    };

    expect(canAccessDashboard(ta, ["TUTOR"])).toBe(false);
    expect(canAccessDashboard(learner, ["TUTOR"])).toBe(false);
    expect(canAccessDashboard(admin, ["TUTOR"])).toBe(false);
  });
});
