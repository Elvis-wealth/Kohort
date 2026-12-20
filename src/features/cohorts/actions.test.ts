import { describe, expect, it } from "vitest";
import {
  parseNaira,
  slugifyCohortTitle,
  validateCohortFormValues,
} from "./schemas";

describe("F4 Cohort draft form validation helpers", () => {
  it("converts cohort titles into URL-safe slugs", () => {
    expect(slugifyCohortTitle("UI/UX Bootcamp, Cohort 5")).toBe(
      "ui-ux-bootcamp-cohort-5"
    );
    expect(slugifyCohortTitle("   ")).toBe("cohort");
  });

  it("parses naira strings with commas or currency symbol into whole naira", () => {
    expect(parseNaira("150,000")).toBe(150_000);
    expect(parseNaira("₦150,000")).toBe(150_000);
    expect(parseNaira("45,500.50")).toBeNaN();
    expect(parseNaira("abc")).toBeNaN();
    expect(parseNaira("")).toBeNaN();
  });

  it("validates shared client and server cohort form fields via Zod", () => {
    const invalid = validateCohortFormValues({
      title: "",
      description: "",
      curriculumOutline: "",
      priceNaira: "",
      capacity: "0",
      startsAt: "",
      endsAt: "",
      defaultClassLink: "https://meet.google.com.evil.io/x",
      communityLink: "https://t.me/fake",
      coverImageKey: "",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors.title).toMatch(/title/i);
      expect(invalid.fieldErrors.priceNaira).toMatch(/price/i);
      expect(invalid.fieldErrors.defaultClassLink).toMatch(
        /meet\.google\.com/i
      );
      expect(invalid.fieldErrors.communityLink).toMatch(/chat\.whatsapp\.com/i);
    }

    const valid = validateCohortFormValues({
      title: "UI/UX Bootcamp, Cohort 5",
      description: "Live 6-week cohort.",
      curriculumOutline: "Week 1 to 6",
      priceNaira: "150,000",
      capacity: "100",
      startsAt: "2027-01-12",
      endsAt: "2027-02-20",
      defaultClassLink: "https://meet.google.com/abc-defg-hij",
      communityLink: "https://chat.whatsapp.com/AbCdEf123",
      coverImageKey: "",
    });
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.price).toBe(150_000);
    }
  });
});
