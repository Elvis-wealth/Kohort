import { describe, expect, it } from "vitest";
import {
  createClassSessionSchema,
  formatUtcToWatDateInput,
  formatUtcToWatTimeInput,
  inferVideoToolFromLink,
  isAllowedMeetingLink,
  meetingLinkSchema,
  parseWatDateTimeToUtc,
  resolveClassMeetingLink,
  validateClassFormValues,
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

describe("F15 createClassSessionSchema and WAT conversion", () => {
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

  it("converts WAT date/time inputs to UTC and back without offset drift", () => {
    const utc = parseWatDateTimeToUtc("2026-12-08", "19:00");
    expect(utc?.toISOString()).toBe("2026-12-08T18:00:00.000Z");
    if (utc) {
      expect(formatUtcToWatDateInput(utc)).toBe("2026-12-08");
      expect(formatUtcToWatTimeInput(utc)).toBe("19:00");
    }
  });

  it("validates shared class form values and infers video tool", () => {
    expect(inferVideoToolFromLink("https://us02web.zoom.us/j/123")).toBe(
      "ZOOM"
    );
    expect(inferVideoToolFromLink("https://teams.microsoft.com/l/x")).toBe(
      "TEAMS"
    );

    const invalid = validateClassFormValues({
      title: "",
      dateWat: "",
      timeWat: "",
      durationMinutes: "120",
      linkMode: "custom",
      customLink: "https://zoom.us.evil.io/j/1",
    });
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.fieldErrors.title).toMatch(/title/i);
      expect(invalid.fieldErrors.customLink).toMatch(/zoom\.us/i);
    }

    const valid = validateClassFormValues(
      {
        title: "Week 6: Usability testing",
        dateWat: "2026-12-08",
        timeWat: "19:00",
        durationMinutes: "120",
        linkMode: "default",
        customLink: "",
      },
      "https://meet.google.com/kqv-wnra-tbe"
    );
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.data.startsAt.toISOString()).toBe(
        "2026-12-08T18:00:00.000Z"
      );
      expect(valid.data.videoTool).toBe("GOOGLE_MEET");
      expect(valid.data.meetingLink).toBeNull();
    }
  });
});
