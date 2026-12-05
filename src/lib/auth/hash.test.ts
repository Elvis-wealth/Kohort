import { describe, expect, it } from "vitest";
import { codesMatch, generateCode, hashCode } from "@/lib/auth/hash";

describe("F1 sign-in code hashing", () => {
  const email = "tutor@example.com";

  it("generates a 6-digit code", () => {
    for (let i = 0; i < 100; i++) {
      expect(generateCode()).toMatch(/^\d{6}$/);
    }
  });

  it("hashes the code bound to the normalized email instead of storing it raw", () => {
    const hash = hashCode(email, "123456", "secret");
    expect(hash).not.toContain("123456");
    expect(hash).toBe(hashCode("  TUTOR@example.com ", "123456", "secret"));
    expect(hash).not.toBe(hashCode("other@example.com", "123456", "secret"));
    expect(hash).not.toBe(hashCode(email, "123456", "other-secret"));
  });

  it("matches only the correct email, code, and secret", () => {
    const hash = hashCode(email, "123456", "secret");
    expect(codesMatch(email, "123456", hash, "secret")).toBe(true);
    expect(codesMatch("other@example.com", "123456", hash, "secret")).toBe(
      false
    );
    expect(codesMatch(email, "654321", hash, "secret")).toBe(false);
    expect(codesMatch(email, "123456", hash, "other-secret")).toBe(false);
  });
});
