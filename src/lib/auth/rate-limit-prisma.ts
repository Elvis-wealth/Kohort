import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  AUTH_RATE_LIMITS,
  checkRules,
  extractClientIp,
  type RateLimitDecision,
  type RateLimitEntry,
  type RateLimitStore,
} from "@/lib/auth/rate-limit";

export const prismaRateLimitStore: RateLimitStore = {
  async increment(
    keyHash: string,
    windowMs: number,
    now: Date
  ): Promise<RateLimitEntry> {
    const nextResetAt = new Date(now.getTime() + windowMs);

    return prisma.$transaction(async (tx) => {
      const existing = await tx.rateLimit.findUnique({ where: { keyHash } });
      if (!existing || existing.resetAt.getTime() <= now.getTime()) {
        return tx.rateLimit.upsert({
          where: { keyHash },
          create: { keyHash, count: 1, resetAt: nextResetAt },
          update: { count: 1, resetAt: nextResetAt },
        });
      }
      return tx.rateLimit.update({
        where: { keyHash },
        data: { count: { increment: 1 } },
      });
    });
  },
};

async function getRequestIp(): Promise<string> {
  const requestHeaders = await headers();
  return extractClientIp(requestHeaders);
}

export async function limitRequestCode(
  email: string,
  secret: string
): Promise<RateLimitDecision> {
  if (process.env.RATE_LIMIT_DISABLED === "true") return { allowed: true };
  const ip = await getRequestIp();
  return checkRules(
    prismaRateLimitStore,
    [
      { rule: AUTH_RATE_LIMITS.requestCodeIpShort, subject: ip },
      { rule: AUTH_RATE_LIMITS.requestCodeIpDaily, subject: ip },
      { rule: AUTH_RATE_LIMITS.requestCodeEmailCooldown, subject: email },
      { rule: AUTH_RATE_LIMITS.requestCodeEmailShort, subject: email },
    ],
    secret
  );
}

export async function limitVerifyCode(
  secret: string
): Promise<RateLimitDecision> {
  if (process.env.RATE_LIMIT_DISABLED === "true") return { allowed: true };
  const ip = await getRequestIp();
  return checkRules(
    prismaRateLimitStore,
    [{ rule: AUTH_RATE_LIMITS.verifyCodeIp, subject: ip }],
    secret
  );
}

export async function limitSignOut(secret: string): Promise<RateLimitDecision> {
  if (process.env.RATE_LIMIT_DISABLED === "true") return { allowed: true };
  const ip = await getRequestIp();
  return checkRules(
    prismaRateLimitStore,
    [{ rule: AUTH_RATE_LIMITS.signOutIp, subject: ip }],
    secret
  );
}
