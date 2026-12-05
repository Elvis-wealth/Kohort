import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export function generateCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashCode(email: string, code: string, secret: string): string {
  const normalized = email.trim().toLowerCase();
  return createHmac("sha256", secret)
    .update(`${normalized}:${code}`)
    .digest("hex");
}

export function codesMatch(
  email: string,
  code: string,
  expectedHash: string,
  secret: string
): boolean {
  const actual = Buffer.from(hashCode(email, code, secret), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
