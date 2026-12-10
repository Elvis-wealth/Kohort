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

export function inferVideoToolFromLink(
  link: string | null | undefined
): "GOOGLE_MEET" | "ZOOM" | "TEAMS" {
  if (!link) return "GOOGLE_MEET";
  try {
    const host = new URL(link.trim()).hostname.toLowerCase();
    if (host === "zoom.us" || isZoomSubdomain(host)) return "ZOOM";
    if (host === "teams.microsoft.com") return "TEAMS";
  } catch {
    return "GOOGLE_MEET";
  }
  return "GOOGLE_MEET";
}

/**
 * Africa/Lagos (WAT) is permanently UTC+01:00 with no DST.
 */
export function parseWatDateTimeToUtc(
  dateStr: string,
  timeStr: string
): Date | undefined {
  const d = dateStr.trim();
  const t = timeStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !/^\d{2}:\d{2}$/.test(t)) {
    return undefined;
  }
  const parsed = new Date(`${d}T${t}:00+01:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export function formatUtcToWatDateInput(date: Date): string {
  return new Date(date.getTime() + 3_600_000).toISOString().slice(0, 10);
}

export function formatUtcToWatTimeInput(date: Date): string {
  return new Date(date.getTime() + 3_600_000).toISOString().slice(11, 16);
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

export interface ClassFormRawInput {
  title: string;
  dateWat: string;
  timeWat: string;
  durationMinutes: string;
  linkMode: "default" | "custom";
  customLink: string;
}

export type ClassFieldErrors = Partial<Record<keyof ClassFormRawInput, string>>;

export function validateClassFormValues(
  raw: ClassFormRawInput,
  cohortDefaultLink?: string | null
) {
  const fieldErrors: ClassFieldErrors = {};
  const startsAt = parseWatDateTimeToUtc(raw.dateWat, raw.timeWat);
  if (!raw.dateWat.trim()) fieldErrors.dateWat = "Date is required";
  if (!raw.timeWat.trim()) fieldErrors.timeWat = "Start time is required";
  if (raw.dateWat.trim() && raw.timeWat.trim() && !startsAt) {
    fieldErrors.dateWat = "Enter a valid date and time";
  }

  const duration = Number(raw.durationMinutes);
  const customLink = raw.linkMode === "custom" ? raw.customLink.trim() : "";
  if (raw.linkMode === "custom" && !customLink) {
    fieldErrors.customLink = "Enter a meeting link or use the cohort default";
  }

  const resolvedLink = resolveClassMeetingLink(cohortDefaultLink, customLink);
  const videoTool = inferVideoToolFromLink(resolvedLink);

  const parsed = createClassSessionSchema.safeParse({
    title: raw.title,
    startsAt: startsAt ?? new Date(0),
    durationMinutes: Number.isInteger(duration) ? duration : 0,
    videoTool,
    meetingLink: customLink || undefined,
  });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      const mapped: keyof ClassFormRawInput =
        key === "meetingLink" ? "customLink" : (key as keyof ClassFormRawInput);
      if (!fieldErrors[mapped]) fieldErrors[mapped] = issue.message;
    }
  }

  if (Object.keys(fieldErrors).length > 0 || !parsed.success) {
    return { ok: false as const, fieldErrors };
  }

  return {
    ok: true as const,
    data: {
      title: parsed.data.title,
      startsAt: parsed.data.startsAt,
      durationMinutes: parsed.data.durationMinutes,
      videoTool: parsed.data.videoTool,
      meetingLink: customLink || null,
    },
  };
}
