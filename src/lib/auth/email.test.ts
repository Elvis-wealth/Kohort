import { describe, expect, it } from "vitest";
import { signInCodeEmail } from "@/lib/auth/email";

describe("F1 sign-in code email", () => {
  it("uses the Kohorts subject and includes the code", () => {
    const email = signInCodeEmail("123456");

    expect(email.subject).toBe("Your Kohorts sign-in code");
    expect(email.text).toContain("123456");
    expect(email.html).toContain("123456");
  });

  it("keeps the brand colours and expiry note in the HTML", () => {
    const email = signInCodeEmail("000042");

    expect(email.html).toContain("#000000");
    expect(email.html).toContain("#595959");
    expect(email.html).toContain("expires in 5 minutes");
  });

  it("preserves leading zeros in the code", () => {
    const email = signInCodeEmail("000042");

    expect(email.text).toContain("000042");
    expect(email.html).toContain("000042");
  });
});
