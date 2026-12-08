import { describe, expect, it } from "vitest";
import {
  createClassSessionSchema,
  isAllowedMeetingLink,
  meetingLinkSchema,
  resolveClassMeetingLink,
} from "./links";

describe("F17 meetingLinkSchema and resolveClassMeetingLink", () => {
  it("accepts Google Meet, Zoom, and Teams https links", () => {
    expect(isAllowedMeetingLink("https://meet.google.com/abc-defg-hij")).toBe(
      true
    );
    expect(isAllowedMeetingLink("https://zoom.us/j/1234567890")).toBe(true);
    expect(isAllowedMeetingLink("https://us02web.zoom.us/j/1234567890")).toBe(
      true
    );
    expect(
      isAllowedMeetingLink("https://teams.microsoft.com/l/meetup-join/19%3a")
    ).toBe(true);
    expect(
      meetingLinkSchema.safeParse("https://meet.google.com/abc-defg-hij")
        .success
    ).toBe(true);
  });

  it("rejects look-alike hosts, http links, and unsupported domains", () => {
    expect(
      isAllowedMeetingLink("https://meet.google.com.evil.io/abc-defg-hij")
    ).toBe(false);
    expect(isAllowedMeetingLink("https://zoom.us.example.com/j/123")).toBe(
      false
    );
    expect(isAllowedMeetingLink("http://meet.google.com/abc-defg-hij")).toBe(
      false
    );
    expect(isAllowedMeetingLink("https://example.com/meeting")).toBe(false);
  });

  it("uses the per-class override when set and falls back to cohort default", () => {
    expect(
      resolveClassMeetingLink(
        "https://meet.google.com/default-room",
        "https://zoom.us/j/999"
      )
    ).toBe("https://zoom.us/j/999");

    expect(
      resolveClassMeetingLink("https://meet.google.com/default-room", null)
    ).toBe("https://meet.google.com/default-room");

    expect(resolveClassMeetingLink(null, "")).toBeNull();
  });
});

describe("F15 createClassSessionSchema", () => {
  it("accepts a valid class session with UTC start time and duration", () => {
    const result = createClassSessionSchema.safeParse({
      title: "Week 6: Usability testing",
      startsAt: new Date("2026-12-08T18:00:00.000Z"),
      durationMinutes: 120,
      videoTool: "GOOGLE_MEET",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid durations outside 15 to 480 minutes", () => {
    const tooShort = createClassSessionSchema.safeParse({
      title: "Quick check-in",
      startsAt: new Date("2026-12-08T18:00:00.000Z"),
      durationMinutes: 5,
      videoTool: "ZOOM",
    });
    expect(tooShort.success).toBe(false);
  });
});
