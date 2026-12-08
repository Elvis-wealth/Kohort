import { describe, expect, it } from "vitest";
import { applyDigitAtIndex, sanitizeCodeDigits } from "./code-input";

describe("F1 CodeInput digit sanitization and paste", () => {
  it("strips non-digits and truncates pasted text to 6 digits", () => {
    expect(sanitizeCodeDigits("48 21 90")).toBe("482190");
    expect(sanitizeCodeDigits("code: 123-456-789")).toBe("123456");
    expect(sanitizeCodeDigits("abc")).toBe("");
  });

  it("updates a single digit position cleanly", () => {
    expect(applyDigitAtIndex("482190", 2, "7")).toBe("487190");
    expect(applyDigitAtIndex("48", 2, "5")).toBe("485");
    expect(applyDigitAtIndex("482190", 0, "")).toBe("82190");
  });
});
