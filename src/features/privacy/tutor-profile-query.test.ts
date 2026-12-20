import { describe, expect, it } from "vitest";
import {
  computeInitials,
  inferClassToolLabel,
  inferCommunityLabel,
} from "./tutor-profile-query";

describe("F3 TutorProfile helpers", () => {
  it("infers class video tool labels from cohort default links", () => {
    expect(inferClassToolLabel("https://meet.google.com/abc-defg-hij")).toBe(
      "Google Meet"
    );
    expect(inferClassToolLabel("https://zoom.us/j/123456")).toBe("Zoom");
    expect(inferClassToolLabel("https://teams.microsoft.com/l/meetup")).toBe(
      "Microsoft Teams"
    );
    expect(inferClassToolLabel(null)).toBe("Not set");
  });

  it("infers community labels from cohort community links", () => {
    expect(inferCommunityLabel("https://chat.whatsapp.com/xyz")).toBe(
      "WhatsApp"
    );
    expect(inferCommunityLabel("https://discord.gg/abc")).toBe("Discord");
    expect(inferCommunityLabel(null)).toBe("Not set");
  });

  it("computes initials from name or email fallback", () => {
    expect(computeInitials("Tobi Adeyemi", "tobi@kohorts.app")).toBe("TA");
    expect(computeInitials("", "tobi.adeyemi@kohorts.app")).toBe("TA");
  });
});
