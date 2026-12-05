import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  createSessionRecord,
  hashSessionToken,
  isSessionActive,
  revokeSession,
  touchSession,
} from "@/lib/auth/session-store";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";
import { prismaSessionDelegate } from "@/lib/auth/session-prisma";

export async function setSessionCookie(
  userId: string,
  secret: string
): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const requestHeaders = await headers();
  const userAgent = requestHeaders.get("user-agent");

  await createSessionRecord(prismaSessionDelegate, {
    userId,
    token,
    secret,
    userAgent,
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

export async function readSessionUserId(
  secret: string
): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const tokenHash = hashSessionToken(token, secret);
  const session = await prisma.session.findUnique({ where: { tokenHash } });
  if (!session || !isSessionActive(session)) return null;

  await touchSession(prismaSessionDelegate, session.id);
  return session.userId;
}

export async function clearSessionCookie(secret: string): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    const tokenHash = hashSessionToken(token, secret);
    const session = await prisma.session.findUnique({ where: { tokenHash } });
    if (session) await revokeSession(prismaSessionDelegate, session.id);
  }
  store.delete(SESSION_COOKIE);
}
