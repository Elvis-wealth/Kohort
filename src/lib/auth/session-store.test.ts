import { describe, expect, it } from "vitest";
import {
  SESSION_INACTIVITY_MS,
  createSessionRecord,
  hashSessionToken,
  isSessionActive,
  revokeSession,
  touchSession,
  type SessionDelegate,
  type SessionRecord,
} from "./session-store";

function makeFakeDelegate(): {
  delegate: SessionDelegate;
  records: Map<string, SessionRecord>;
} {
  const records = new Map<string, SessionRecord>();
  const delegate: SessionDelegate = {
    async create({ data }) {
      const record: SessionRecord = {
        id: `sess_${records.size + 1}`,
        userId: data.userId,
        tokenHash: data.tokenHash,
        createdAt: data.createdAt,
        lastActiveAt: data.lastActiveAt,
        expiresAt: data.expiresAt,
        revokedAt: null,
        userAgent: data.userAgent ?? null,
      };
      records.set(record.id, record);
      return record;
    },
    async update({ where, data }) {
      const existing = records.get(where.id);
      if (!existing) throw new Error("Session not found");
      const updated: SessionRecord = { ...existing, ...data };
      records.set(where.id, updated);
      return updated;
    },
  };
  return { delegate, records };
}

describe("F12 Session tracking", () => {
  const secret = "test-only-secret-value";

  it("hashes session tokens without storing the raw token", async () => {
    const { delegate } = makeFakeDelegate();
    const now = new Date("2026-12-01T10:00:00.000Z");
    const rawToken = "fake-session-token-value";

    const session = await createSessionRecord(delegate, {
      userId: "user_1",
      token: rawToken,
      secret,
      userAgent: "TestBrowser/1.0",
      now,
    });

    expect(session.tokenHash).toBe(hashSessionToken(rawToken, secret));
    expect(session.tokenHash).not.toBe(rawToken);
    expect(session.createdAt).toEqual(now);
    expect(session.lastActiveAt).toEqual(now);
    expect(session.expiresAt.getTime() - now.getTime()).toBe(
      SESSION_INACTIVITY_MS
    );
    expect(session.revokedAt).toBeNull();
  });

  it("marks sessions inactive after 30 days of inactivity or when revoked", () => {
    const start = new Date("2026-12-01T10:00:00.000Z");
    const expiresAt = new Date(start.getTime() + SESSION_INACTIVITY_MS);

    expect(isSessionActive({ expiresAt, revokedAt: null }, start)).toBe(true);
    expect(
      isSessionActive(
        { expiresAt, revokedAt: null },
        new Date(expiresAt.getTime() + 1000)
      )
    ).toBe(false);
    expect(isSessionActive({ expiresAt, revokedAt: start }, start)).toBe(false);
  });

  it("updates lastActiveAt and slides expiresAt on activity, and records revokedAt on logout", async () => {
    const { delegate } = makeFakeDelegate();
    const createdAt = new Date("2026-12-01T10:00:00.000Z");
    const session = await createSessionRecord(delegate, {
      userId: "user_2",
      token: "another-fake-token",
      secret,
      now: createdAt,
    });

    const activeAt = new Date("2026-12-10T12:00:00.000Z");
    const touched = await touchSession(delegate, session.id, activeAt);
    expect(touched.lastActiveAt).toEqual(activeAt);
    expect(touched.expiresAt.getTime() - activeAt.getTime()).toBe(
      SESSION_INACTIVITY_MS
    );

    const logoutAt = new Date("2026-12-11T08:30:00.000Z");
    const revoked = await revokeSession(delegate, session.id, logoutAt);
    expect(revoked.revokedAt).toEqual(logoutAt);
    expect(isSessionActive(revoked, logoutAt)).toBe(false);
  });
});
