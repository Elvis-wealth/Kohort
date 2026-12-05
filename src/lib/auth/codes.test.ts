import { beforeEach, describe, expect, it, vi } from "vitest";
import { requestCode, verifyCode } from "@/lib/auth/codes";
import { hashCode } from "@/lib/auth/hash";

const prismaMock = vi.hoisted(() => ({
  signInCode: {
    findUnique: vi.fn(),
    upsert: vi.fn(),
    update: vi.fn(),
    deleteMany: vi.fn(),
  },
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

const SECRET = "test-secret";
const EMAIL = "tutor@example.com";

function codeRecord(
  code: string,
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  return {
    email: EMAIL,
    codeHash: hashCode(EMAIL, code, SECRET),
    expiresAt: new Date(Date.now() + 60_000),
    attempts: 0,
    lockedUntil: null,
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("F1/F12 sign-in code request and verification", () => {
  it("requestCode upserts a hashed code and returns a 6-digit code", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(null);
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.signInCode.upsert.mockResolvedValue(undefined);

    const outcome = await requestCode(EMAIL, "signup", SECRET);

    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.code).toMatch(/^\d{6}$/);
    expect(prismaMock.signInCode.upsert).toHaveBeenCalledOnce();
    const args = prismaMock.signInCode.upsert.mock.calls[0][0] as {
      where: { email: string };
      create: { codeHash: string; expiresAt: Date };
    };
    expect(args.where.email).toBe(EMAIL);
    expect(args.create.codeHash).not.toBe(outcome.code);
    const ttlMs = args.create.expiresAt.getTime() - Date.now();
    expect(ttlMs).toBeGreaterThan(4.9 * 60 * 1000);
    expect(ttlMs).toBeLessThanOrEqual(5 * 60 * 1000 + 1000);
  });

  it("requestCode refuses to issue a code while the email is locked", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { lockedUntil: new Date(Date.now() + 60_000) })
    );

    await expect(requestCode(EMAIL, "login", SECRET)).resolves.toEqual({
      ok: false,
      reason: "locked",
    });
    expect(prismaMock.signInCode.upsert).not.toHaveBeenCalled();
  });

  it("requestCode returns no-account when logging in with an unknown email", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(null);
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(requestCode(EMAIL, "login", SECRET)).resolves.toEqual({
      ok: false,
      reason: "no-account",
    });
    expect(prismaMock.signInCode.upsert).not.toHaveBeenCalled();
  });

  it("requestCode returns already-exists when signing up with an existing email", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(null);
    prismaMock.user.findUnique.mockResolvedValue({ id: "user-1" });

    await expect(requestCode(EMAIL, "signup", SECRET)).resolves.toEqual({
      ok: false,
      reason: "already-exists",
    });
    expect(prismaMock.signInCode.upsert).not.toHaveBeenCalled();
  });

  it("requestCode preserves attempts when resending during an unexpired code", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { attempts: 4 })
    );
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.signInCode.upsert.mockResolvedValue(undefined);

    const outcome = await requestCode(EMAIL, "signup", SECRET);

    expect(outcome.ok).toBe(true);
    const args = prismaMock.signInCode.upsert.mock.calls[0][0] as {
      update: Record<string, unknown>;
    };
    expect(args.update).not.toHaveProperty("attempts");
  });

  it("returns no-code when there is no pending code", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(null);

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "no-code" }
    );
  });

  it("returns locked while the email is locked", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { lockedUntil: new Date(Date.now() + 60_000) })
    );

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "locked" }
    );
  });

  it("returns expired when the code has expired", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { expiresAt: new Date(Date.now() - 1_000) })
    );

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "expired" }
    );
  });

  it("atomically increments wrong attempts and returns attempts left", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { attempts: 1 })
    );
    prismaMock.signInCode.update.mockResolvedValue({ attempts: 2 });

    await expect(verifyCode(EMAIL, "999999", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "wrong-code", attemptsLeft: 3 }
    );

    expect(prismaMock.signInCode.update).toHaveBeenCalledWith({
      where: { email: EMAIL },
      data: { attempts: { increment: 1 } },
    });
  });

  it("locks the email after 5 wrong codes", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { attempts: 4 })
    );
    prismaMock.signInCode.update
      .mockResolvedValueOnce({ attempts: 5 })
      .mockResolvedValueOnce(undefined);

    const result = await verifyCode(EMAIL, "999999", "login", SECRET);

    expect(result).toEqual({ ok: false, reason: "locked" });
    const lockArgs = prismaMock.signInCode.update.mock.calls[1][0] as {
      data: { attempts: number; lockedUntil: Date };
    };
    expect(lockArgs.data.attempts).toBe(0);
    expect(lockArgs.data.lockedUntil).toBeInstanceOf(Date);
  });

  it("rejects concurrent replay if atomic deleteMany consumes 0 rows", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(codeRecord("123456"));
    prismaMock.signInCode.deleteMany.mockResolvedValue({ count: 0 });

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "no-code" }
    );
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
  });

  it("signup creates a tutor account on a correct code", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(codeRecord("123456"));
    prismaMock.signInCode.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.user.create.mockResolvedValue({ id: "user-1" });

    await expect(
      verifyCode(EMAIL, "123456", "signup", SECRET)
    ).resolves.toEqual({ ok: true, userId: "user-1", isNew: true });

    expect(prismaMock.user.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ email: EMAIL, role: "TUTOR" }),
    });
  });

  it("login succeeds for an existing user on a correct code", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(codeRecord("123456"));
    prismaMock.signInCode.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.user.findUnique.mockResolvedValue({ id: "user-1" });

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: true, userId: "user-1", isNew: false }
    );

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it("login returns no-account when the email has no user", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(codeRecord("123456"));
    prismaMock.signInCode.deleteMany.mockResolvedValue({ count: 1 });
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(verifyCode(EMAIL, "123456", "login", SECRET)).resolves.toEqual(
      { ok: false, reason: "no-account" }
    );
  });

  it("a code hashed for one email does not verify for another email", async () => {
    prismaMock.signInCode.findUnique.mockResolvedValue(
      codeRecord("123456", { email: "other@example.com" })
    );
    prismaMock.signInCode.update.mockResolvedValue({ attempts: 1 });

    await expect(
      verifyCode("other@example.com", "123456", "login", SECRET)
    ).resolves.toEqual({ ok: false, reason: "wrong-code", attemptsLeft: 4 });
  });
});
