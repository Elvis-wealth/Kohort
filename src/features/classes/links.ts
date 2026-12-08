import { z } from "zod";

const MEETING_HOSTS = new Set([
  "meet.google.com",
  "zoom.us",
  "teams.microsoft.com",
]);

function isZoomSubdomain(hostname: string): boolean {
  return hostname.endsWith(".zoom.us") && hostname.length > ".zoom.us".length;
}

export function isAllowedMeetingLink(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return MEETING_HOSTS.has(host) || isZoomSubdomain(host);
  } catch {
    return false;
  }
}

export const meetingLinkSchema = z
  .string()
  .trim()
  .refine(isAllowedMeetingLink, {
    message:
      "Meeting link must be an https link on meet.google.com, zoom.us, or teams.microsoft.com",
  });

export function resolveClassMeetingLink(
  cohortDefaultLink: string | null | undefined,
  classOverrideLink: string | null | undefined
): string | null {
  const override = classOverrideLink?.trim();
  if (override) return override;
  const fallback = cohortDefaultLink?.trim();
  return fallback || null;
}

export const createClassSessionSchema = z.object({
  title: z.string().trim().min(1, "Class title is required").max(160),
  startsAt: z.date(),
  durationMinutes: z
    .number()
    .int("Duration must be a whole number of minutes")
    .min(15, "Duration must be at least 15 minutes")
    .max(480, "Duration must be 8 hours or less"),
  videoTool: z.enum(["GOOGLE_MEET", "ZOOM", "TEAMS"]),
  meetingLink: meetingLinkSchema.optional(),
});

export type CreateClassSessionInput = z.infer<typeof createClassSessionSchema>;
