"use server";

import {
  clearSessionCookie,
  readSessionUserId,
  setSessionCookie,
} from "@/lib/auth/cookies";
import { requestCode, verifyCode, type AuthMode } from "@/lib/auth/codes";
import { signInCodeEmail } from "@/lib/auth/email";
import {
  limitRequestCode,
  limitSignOut,
  limitVerifyCode,
} from "@/lib/auth/rate-limit-prisma";
import { sendMail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import {
  requestCodeSchema,
  verifyCodeSchema,
} from "@/features/onboarding/schemas";

export type RequestCodeResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        "invalid" | "send-failed" | "locked" | "no-account" | "already-exists";
    }
  | { ok: false; reason: "rate-limited"; retryAfterSeconds: number };

export type VerifyReason =
  | "no-code"
  | "locked"
  | "expired"
  | "wrong-code"
  | "no-account"
  | "invalid"
  | "rate-limited";

function requireSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET environment variable is not set");
  return secret;
}

export async function requestCodeAction(
  email: string,
  mode: AuthMode
): Promise<RequestCodeResult> {
  const parsed = requestCodeSchema.safeParse({ email, mode });
  if (!parsed.success) return { ok: false, reason: "invalid" };

  const secret = requireSecret();
  const limit = await limitRequestCode(parsed.data.email, secret);
  if (!limit.allowed) {
    return {
      ok: false,
      reason: "rate-limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  const requested = await requestCode(
    parsed.data.email,
    parsed.data.mode,
    secret
  );
  if (!requested.ok) return { ok: false, reason: requested.reason };

  try {
    await sendMail({
      to: parsed.data.email,
      ...signInCodeEmail(requested.code),
    });
  } catch {
    return { ok: false, reason: "send-failed" };
  }
  return { ok: true };
}

export async function verifyCodeAction(
  email: string,
  code: string,
  mode: AuthMode,
  consentAccepted?: boolean
): Promise<
  | { ok: true }
  | {
      ok: false;
      reason: VerifyReason;
      attemptsLeft?: number;
      retryAfterSeconds?: number;
    }
> {
  const parsed = verifyCodeSchema.safeParse({
    email,
    code,
    mode,
    consentAccepted,
  });
  if (!parsed.success) return { ok: false, reason: "invalid" };

  const secret = requireSecret();
  const limit = await limitVerifyCode(secret);
  if (!limit.allowed) {
    return {
      ok: false,
      reason: "rate-limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }

  const result = await verifyCode(
    parsed.data.email,
    parsed.data.code,
    parsed.data.mode,
    secret
  );
  if (!result.ok) {
    return {
      ok: false,
      reason: result.reason,
      attemptsLeft: "attemptsLeft" in result ? result.attemptsLeft : undefined,
    };
  }
  await setSessionCookie(result.userId, secret);
  return { ok: true };
}

export async function getSignedInUserAction(): Promise<{
  email: string;
  role: string;
} | null> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;

  try {
    const userId = await readSessionUserId(secret);
    if (!userId) return null;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, role: true },
    });
    return user ? { email: user.email, role: user.role } : null;
  } catch {
    return null;
  }
}

export async function signOutAction(): Promise<
  | { ok: true }
  | { ok: false; reason: "rate-limited"; retryAfterSeconds: number }
> {
  const secret = requireSecret();
  const limit = await limitSignOut(secret);
  if (!limit.allowed) {
    return {
      ok: false,
      reason: "rate-limited",
      retryAfterSeconds: limit.retryAfterSeconds,
    };
  }
  await clearSessionCookie(secret);
  return { ok: true };
}
