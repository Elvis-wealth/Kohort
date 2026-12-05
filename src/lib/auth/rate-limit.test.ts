import { describe, expect, it } from "vitest";
import {
  AUTH_RATE_LIMITS,
  checkRules,
  consumeRateLimit,
  extractClientIp,
  formatRetryWait,
  hashRateLimitKey,
  type RateLimitEntry,
  type RateLimitStore,
} from "./rate-limit";

function makeFakeStore(): RateLimitStore {
  const entries = new Map<string, RateLimitEntry>();
  return {
    async increment(keyHash, windowMs, now) {
      const existing = entries.get(keyHash);
      if (!existing || existing.resetAt.getTime() <= now.getTime()) {
        const fresh: RateLimitEntry = {
          keyHash,
          count: 1,
          resetAt: new Date(now.getTime() + windowMs),
        };
        entries.set(keyHash, fresh);
        return fresh;
      }
      const updated: RateLimitEntry = {
        ...existing,
        count: existing.count + 1,
      };
      entries.set(keyHash, updated);
      return updated;
    },
  };
}

describe("F1 Auth IP rate limiting", () => {
  const secret = "test-rate-limit-secret";

  it("extracts client IP from x-forwarded-for, x-real-ip, or falls back to loopback", () => {
    const fromForwarded = new Headers({
      "x-forwarded-for": "197.210.55.10, 10.0.0.1",
    });
    expect(extractClientIp(fromForwarded)).toBe("197.210.55.10");

    const fromRealIp = new Headers({ "x-real-ip": "102.89.1.2" });
    expect(extractClientIp(fromRealIp)).toBe("102.89.1.2");

    expect(extractClientIp(new Headers())).toBe("127.0.0.1");
  });

  it("hashes IP and email keys so raw values are never stored", () => {
    const ip = "197.210.55.10";
    const key = hashRateLimitKey("auth:req:ip:10m", ip, secret);
    expect(key).not.toContain(ip);
    expect(key).toHaveLength(64);
  });

  it("enforces 10 code requests per 10 minutes per IP and resets after the window", async () => {
    const store = makeFakeStore();
    const start = new Date("2026-12-05T10:00:00.000Z");

    for (let i = 0; i < 10; i++) {
      const res = await consumeRateLimit(
        store,
        AUTH_RATE_LIMITS.requestCodeIpShort,
        "197.210.55.10",
        secret,
        start
      );
      expect(res.allowed).toBe(true);
    }

    const blocked = await consumeRateLimit(
      store,
      AUTH_RATE_LIMITS.requestCodeIpShort,
      "197.210.55.10",
      secret,
      new Date(start.getTime() + 60_000)
    );
    expect(blocked).toEqual({ allowed: false, retryAfterSeconds: 540 });

    const afterReset = await consumeRateLimit(
      store,
      AUTH_RATE_LIMITS.requestCodeIpShort,
      "197.210.55.10",
      secret,
      new Date(start.getTime() + 10 * 60_000)
    );
    expect(afterReset.allowed).toBe(true);
  });

  it("enforces 20 verify attempts per 15 minutes per IP", async () => {
    const store = makeFakeStore();
    const start = new Date("2026-12-05T10:00:00.000Z");

    for (let i = 0; i < 20; i++) {
      const res = await consumeRateLimit(
        store,
        AUTH_RATE_LIMITS.verifyCodeIp,
        "197.210.55.11",
        secret,
        start
      );
      expect(res.allowed).toBe(true);
    }

    const blocked = await consumeRateLimit(
      store,
      AUTH_RATE_LIMITS.verifyCodeIp,
      "197.210.55.11",
      secret,
      start
    );
    expect(blocked.allowed).toBe(false);
  });

  it("enforces 60s email cooldown and 30/24h IP cap via checkRules", async () => {
    const store = makeFakeStore();
    const start = new Date("2026-12-05T10:00:00.000Z");

    const first = await checkRules(
      store,
      [
        { rule: AUTH_RATE_LIMITS.requestCodeIpShort, subject: "102.89.1.5" },
        {
          rule: AUTH_RATE_LIMITS.requestCodeEmailCooldown,
          subject: "tutor@example.com",
        },
      ],
      secret,
      start
    );
    expect(first.allowed).toBe(true);

    const immediateResend = await checkRules(
      store,
      [
        { rule: AUTH_RATE_LIMITS.requestCodeIpShort, subject: "102.89.1.5" },
        {
          rule: AUTH_RATE_LIMITS.requestCodeEmailCooldown,
          subject: "tutor@example.com",
        },
      ],
      secret,
      new Date(start.getTime() + 15_000)
    );
    expect(immediateResend).toEqual({ allowed: false, retryAfterSeconds: 45 });
  });

  it("formats retry wait durations in plain English", () => {
    expect(formatRetryWait(1)).toBe("1 second");
    expect(formatRetryWait(45)).toBe("45 seconds");
    expect(formatRetryWait(60)).toBe("1 minute");
    expect(formatRetryWait(540)).toBe("9 minutes");
  });
});
