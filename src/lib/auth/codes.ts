import { prisma } from "@/lib/prisma";
import { codesMatch, generateCode, hashCode } from "@/lib/auth/hash";

export const CODE_TTL_SECONDS = 5 * 60;
const CODE_TTL_MS = CODE_TTL_SECONDS * 1000;
const LOCK_TTL_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const CONSENT_VERSION = "v1";

export type AuthMode = "login" | "signup";

export type RequestCodeOutcome =
  | { ok: true; code: string }
  | { ok: false; reason: "locked" | "no-account" | "already-exists" };

export type VerifyResult =
  | { ok: true; userId: string; isNew: boolean }
  | {
      ok: false;
      reason: "no-code" | "locked" | "expired" | "wrong-code" | "no-account";
      attemptsLeft?: number;
    };

export async function requestCode(
  email: string,
  mode: AuthMode,
  secret: string
): Promise<RequestCodeOutcome> {
  const normalized = email.trim().toLowerCase();
  const now = Date.now();
  const existing = await prisma.signInCode.findUnique({
    where: { email: normalized },
  });

  if (existing?.lockedUntil && existing.lockedUntil.getTime() > now) {
    return { ok: false, reason: "locked" };
  }

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (mode === "login" && !user) return { ok: false, reason: "no-account" };
  if (mode === "signup" && user) return { ok: false, reason: "already-exists" };

  const code = generateCode();
  const codeHash = hashCode(normalized, code, secret);
  const expiresAt = new Date(now + CODE_TTL_MS);
  const shouldResetAttempts =
    !existing ||
    existing.expiresAt.getTime() <= now ||
    existing.lockedUntil !== null;

  await prisma.signInCode.upsert({
    where: { email: normalized },
    create: { email: normalized, codeHash, expiresAt },
    update: shouldResetAttempts
      ? { codeHash, expiresAt, attempts: 0, lockedUntil: null }
      : { codeHash, expiresAt },
  });

  return { ok: true, code };
}

async function recordFailedAttempt(
  email: string,
  now: number
): Promise<VerifyResult> {
  const updated = await prisma.signInCode.update({
    where: { email },
    data: { attempts: { increment: 1 } },
  });

  if (updated.attempts >= MAX_ATTEMPTS) {
    await prisma.signInCode.update({
      where: { email },
      data: { attempts: 0, lockedUntil: new Date(now + LOCK_TTL_MS) },
    });
    return { ok: false, reason: "locked" };
  }

  return {
    ok: false,
    reason: "wrong-code",
    attemptsLeft: MAX_ATTEMPTS - updated.attempts,
  };
}

async function resolveAuthUser(
  email: string,
  mode: AuthMode
): Promise<VerifyResult> {
  const existing = await prisma.user.findUnique({ where: { email } });

  if (mode === "signup") {
    if (existing) return { ok: true, userId: existing.id, isNew: false };
    const user = await prisma.user.create({
      data: {
        email,
        role: "TUTOR",
        consentVersion: CONSENT_VERSION,
        consentedAt: new Date(),
      },
    });
    return { ok: true, userId: user.id, isNew: true };
  }

  if (!existing) return { ok: false, reason: "no-account" };
  return { ok: true, userId: existing.id, isNew: false };
}

export async function verifyCode(
  email: string,
  code: string,
  mode: AuthMode,
  secret: string
): Promise<VerifyResult> {
  const normalized = email.trim().toLowerCase();
  const record = await prisma.signInCode.findUnique({
    where: { email: normalized },
  });

  if (!record) return { ok: false, reason: "no-code" };

  const now = Date.now();
  if (record.lockedUntil && record.lockedUntil.getTime() > now) {
    return { ok: false, reason: "locked" };
  }
  if (record.expiresAt.getTime() < now) {
    return { ok: false, reason: "expired" };
  }
  if (!codesMatch(normalized, code, record.codeHash, secret)) {
    return recordFailedAttempt(normalized, now);
  }

  const consumed = await prisma.signInCode.deleteMany({
    where: {
      email: normalized,
      codeHash: record.codeHash,
      expiresAt: { gt: new Date(now) },
      OR: [{ lockedUntil: null }, { lockedUntil: { lte: new Date(now) } }],
    },
  });
  if (consumed.count !== 1) return { ok: false, reason: "no-code" };

  return resolveAuthUser(normalized, mode);
}
