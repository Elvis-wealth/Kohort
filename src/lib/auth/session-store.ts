import { createHmac } from "node:crypto";
import { SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";

export const SESSION_INACTIVITY_MS = SESSION_MAX_AGE_SECONDS * 1000;

export interface SessionRecord {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: Date;
  lastActiveAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
  userAgent: string | null;
}

export interface SessionDelegate {
  create(args: {
    data: {
      userId: string;
      tokenHash: string;
      createdAt: Date;
      lastActiveAt: Date;
      expiresAt: Date;
      userAgent?: string | null;
    };
  }): Promise<SessionRecord>;
  update(args: {
    where: { id: string };
    data: {
      lastActiveAt?: Date;
      expiresAt?: Date;
      revokedAt?: Date;
    };
  }): Promise<SessionRecord>;
}

export function hashSessionToken(token: string, secret: string): string {
  return createHmac("sha256", secret).update(token).digest("hex");
}

export function isSessionActive(
  session: Pick<SessionRecord, "expiresAt" | "revokedAt">,
  now: Date = new Date()
): boolean {
  if (session.revokedAt !== null) return false;
  return session.expiresAt.getTime() > now.getTime();
}

export async function createSessionRecord(
  delegate: SessionDelegate,
  input: {
    userId: string;
    token: string;
    secret: string;
    userAgent?: string | null;
    now?: Date;
  }
): Promise<SessionRecord> {
  const now = input.now ?? new Date();
  const expiresAt = new Date(now.getTime() + SESSION_INACTIVITY_MS);
  const tokenHash = hashSessionToken(input.token, input.secret);

  return delegate.create({
    data: {
      userId: input.userId,
      tokenHash,
      createdAt: now,
      lastActiveAt: now,
      expiresAt,
      userAgent: input.userAgent ?? null,
    },
  });
}

export async function touchSession(
  delegate: SessionDelegate,
  sessionId: string,
  now: Date = new Date()
): Promise<SessionRecord> {
  const expiresAt = new Date(now.getTime() + SESSION_INACTIVITY_MS);
  return delegate.update({
    where: { id: sessionId },
    data: { lastActiveAt: now, expiresAt },
  });
}

export async function revokeSession(
  delegate: SessionDelegate,
  sessionId: string,
  now: Date = new Date()
): Promise<SessionRecord> {
  return delegate.update({
    where: { id: sessionId },
    data: { revokedAt: now },
  });
}
