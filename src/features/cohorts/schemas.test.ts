import { describe, expect, it } from "vitest";
import {
  communityLinkSchema,
  createCohortSchema,
  isAllowedCommunityLink,
} from "./schemas";

const VALID_COHORT = {
  title: "UI/UX Bootcamp, Cohort 5",
  description: "Six-week live cohort on product design fundamentals.",
  curriculumOutline: "Week 1: Research\nWeek 2: Wireframing",
  priceKobo: 15_000_000,
  capacity: 40,
  startsAt: new Date("2027-01-12T00:00:00.000Z"),
  endsAt: new Date("2027-02-23T00:00:00.000Z"),
};

describe("F4 createCohortSchema", () => {
  it("accepts a complete valid cohort payload", () => {
    const result = createCohortSchema.safeParse(VALID_COHORT);
    expect(result.success).toBe(true);
  });

  it("blocks saving when a required field is missing and names the field", () => {
    const result = createCohortSchema.safeParse({
      ...VALID_COHORT,
      title: "   ",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["title"]);
      expect(result.error.issues[0]?.message).toMatch(/title/i);
    }
  });

  it("enforces capacity bounds of 1 to 500", () => {
    expect(
      createCohortSchema.safeParse({ ...VALID_COHORT, capacity: 0 }).success
    ).toBe(false);
    expect(
      createCohortSchema.safeParse({ ...VALID_COHORT, capacity: 501 }).success
    ).toBe(false);
    expect(
      createCohortSchema.safeParse({ ...VALID_COHORT, capacity: 1 }).success
    ).toBe(true);
    expect(
      createCohortSchema.safeParse({ ...VALID_COHORT, capacity: 500 }).success
    ).toBe(true);
  });

  it("rejects end dates on or before start date", () => {
    const result = createCohortSchema.safeParse({
      ...VALID_COHORT,
      endsAt: VALID_COHORT.startsAt,
    });
    expect(result.success).toBe(false);
  });
});

describe("F7 communityLinkSchema", () => {
  it("accepts chat.whatsapp.com and discord.gg https links", () => {
    expect(
      isAllowedCommunityLink("https://chat.whatsapp.com/AbCdEf123456")
    ).toBe(true);
    expect(isAllowedCommunityLink("https://discord.gg/kohorts-design")).toBe(
      true
    );
    expect(
      communityLinkSchema.safeParse("https://discord.gg/kohorts").success
    ).toBe(true);
  });

  it("rejects other hosts, http links, and look-alike domains", () => {
    expect(
      isAllowedCommunityLink("https://chat.whatsapp.com.evil.io/abc")
    ).toBe(false);
    expect(isAllowedCommunityLink("https://discord.gg.example.com/abc")).toBe(
      false
    );
    expect(isAllowedCommunityLink("http://chat.whatsapp.com/abc")).toBe(false);
    expect(isAllowedCommunityLink("https://t.me/kohorts")).toBe(false);
  });
});
