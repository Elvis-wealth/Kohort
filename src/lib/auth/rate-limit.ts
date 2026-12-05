import { createHmac } from "node:crypto";

export interface RateLimitRule {
  name: string;
  limit: number;
  windowMs: number;
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export const AUTH_RATE_LIMITS = {
  requestCodeIpShort: {
    name: "auth:req:ip:10m",
    limit: 10,
    windowMs: 10 * MINUTE,
  },
  requestCodeIpDaily: {
    name: "auth:req:ip:24h",
    limit: 30,
    windowMs: 24 * HOUR,
  },
  requestCodeEmailCooldown: {
    name: "auth:req:email:60s",
    limit: 1,
    windowMs: 1 * MINUTE,
  },
  requestCodeEmailShort: {
    name: "auth:req:email:15m",
    limit: 5,
    windowMs: 15 * MINUTE,
  },
  verifyCodeIp: {
    name: "auth:verify:ip:15m",
    limit: 20,
    windowMs: 15 * MINUTE,
  },
  signOutIp: {
    name: "auth:signout:ip:15m",
    limit: 30,
    windowMs: 15 * MINUTE,
  },
} as const satisfies Record<string, RateLimitRule>;

export interface RateLimitEntry {
  keyHash: string;
  count: number;
  resetAt: Date;
}

export interface RateLimitStore {
  increment(
    keyHash: string,
    windowMs: number,
    now: Date
  ): Promise<RateLimitEntry>;
}

export type RateLimitDecision =
  { allowed: true } | { allowed: false; retryAfterSeconds: number };

export function extractClientIp(headers: {
  get(name: string): string | null;
}): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export function hashRateLimitKey(
  bucket: string,
  subject: string,
  secret: string
): string {
  return createHmac("sha256", secret)
    .update(`${bucket}:${subject.trim().toLowerCase()}`)
    .digest("hex");
}

export async function consumeRateLimit(
  store: RateLimitStore,
  rule: RateLimitRule,
  subject: string,
  secret: string,
  now: Date = new Date()
): Promise<RateLimitDecision> {
  const keyHash = hashRateLimitKey(rule.name, subject, secret);
  const entry = await store.increment(keyHash, rule.windowMs, now);

  if (entry.count > rule.limit) {
    const remainingMs = Math.max(entry.resetAt.getTime() - now.getTime(), 1000);
    return { allowed: false, retryAfterSeconds: Math.ceil(remainingMs / 1000) };
  }
  return { allowed: true };
}

export async function checkRules(
  store: RateLimitStore,
  checks: ReadonlyArray<{ rule: RateLimitRule; subject: string }>,
  secret: string,
  now: Date = new Date()
): Promise<RateLimitDecision> {
  for (const { rule, subject } of checks) {
    const decision = await consumeRateLimit(store, rule, subject, secret, now);
    if (!decision.allowed) return decision;
  }
  return { allowed: true };
}

export function formatRetryWait(retryAfterSeconds: number): string {
  if (retryAfterSeconds < 60) {
    return `${retryAfterSeconds} ${retryAfterSeconds === 1 ? "second" : "seconds"}`;
  }
  const minutes = Math.ceil(retryAfterSeconds / 60);
  return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
}
