import { describe, expect, it } from "vitest";
import {
  requestCodeSchema,
  verifyCodeSchema,
} from "@/features/onboarding/schemas";

describe("F1 sign-up code request validation", () => {
  it("accepts a valid email and mode", () => {
    expect(
      requestCodeSchema.safeParse({
        email: "tutor@example.com",
        mode: "login",
      }).success
    ).toBe(true);
  });

  it("rejects an invalid or empty email", () => {
    expect(
      requestCodeSchema.safeParse({ email: "not-an-email", mode: "login" })
        .success
    ).toBe(false);
    expect(
      requestCodeSchema.safeParse({ email: "", mode: "login" }).success
    ).toBe(false);
    expect(
      requestCodeSchema.safeParse({ email: "a@b", mode: "login" }).success
    ).toBe(false);
  });

  it("rejects an unknown or missing mode", () => {
    expect(
      requestCodeSchema.safeParse({ email: "tutor@example.com", mode: "admin" })
        .success
    ).toBe(false);
    expect(
      requestCodeSchema.safeParse({ email: "tutor@example.com" }).success
    ).toBe(false);
  });
});

describe("F12/F42 sign-in code verification validation", () => {
  it("accepts a valid email, 6-digit code and mode (with consent for signup)", () => {
    expect(
      verifyCodeSchema.safeParse({
        email: "tutor@example.com",
        code: "123456",
        mode: "login",
      }).success
    ).toBe(true);
    expect(
      verifyCodeSchema.safeParse({
        email: "tutor@example.com",
        code: "000000",
        mode: "signup",
        consentAccepted: true,
      }).success
    ).toBe(true);
  });

  it("F42 rejects signup when consent is missing or false", () => {
    expect(
      verifyCodeSchema.safeParse({
        email: "tutor@example.com",
        code: "000000",
        mode: "signup",
      }).success
    ).toBe(false);
    expect(
      verifyCodeSchema.safeParse({
        email: "tutor@example.com",
        code: "000000",
        mode: "signup",
        consentAccepted: false,
      }).success
    ).toBe(false);
  });

  it("rejects a code that is not exactly 6 digits", () => {
    const base = { email: "tutor@example.com", mode: "login" as const };
    expect(verifyCodeSchema.safeParse({ ...base, code: "123" }).success).toBe(
      false
    );
    expect(
      verifyCodeSchema.safeParse({ ...base, code: "12345a" }).success
    ).toBe(false);
    expect(
      verifyCodeSchema.safeParse({ ...base, code: "1234567" }).success
    ).toBe(false);
  });

  it("rejects an unknown mode", () => {
    expect(
      verifyCodeSchema.safeParse({
        email: "tutor@example.com",
        code: "123456",
        mode: "admin",
      }).success
    ).toBe(false);
  });
});
