import { z } from "zod";
import { meetingLinkSchema } from "@/features/classes/links";

const COMMUNITY_HOSTS = new Set(["chat.whatsapp.com", "discord.gg"]);

export function isAllowedCommunityLink(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") return false;
    return COMMUNITY_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export const communityLinkSchema = z
  .string()
  .trim()
  .refine(isAllowedCommunityLink, {
    message:
      "Community link must start with https://chat.whatsapp.com or https://discord.gg",
  });

export const createCohortSchema = z
  .object({
    title: z.string().trim().min(1, "Cohort title is required").max(120),
    description: z.string().trim().min(1, "Description is required").max(4000),
    curriculumOutline: z
      .string()
      .trim()
      .min(1, "Curriculum outline is required")
      .max(8000),
    price: z
      .number()
      .int("Price must be a whole number of naira")
      .min(1, "Price must be at least ₦1"),
    capacity: z
      .number()
      .int("Capacity must be a whole number")
      .min(1, "Capacity must be between 1 and 500")
      .max(500, "Capacity must be between 1 and 500"),
    startsAt: z.date(),
    endsAt: z.date(),
    communityLink: communityLinkSchema.optional(),
    coverImageKey: z
      .string()
      .refine(
        (value) => /^https?:\/\//.test(value) || value.startsWith("/uploads/"),
        "Cover image must be a valid URL"
      )
      .optional(),
  })
  .refine((data) => data.endsAt > data.startsAt, {
    path: ["endsAt"],
    message: "End date must be after start date",
  });

export type CreateCohortInput = z.infer<typeof createCohortSchema>;

export interface CohortFormRawInput {
  title: string;
  description: string;
  curriculumOutline: string;
  priceNaira: string;
  capacity: string;
  startsAt: string;
  endsAt: string;
  defaultClassLink: string;
  communityLink: string;
  coverImageKey: string;
}

export type CohortFieldErrors = Partial<
  Record<keyof CohortFormRawInput, string>
>;

export function slugifyCohortTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || "cohort";
}

export function parseNaira(raw: string): number {
  const cleaned = raw.replace(/[,₦\s]/g, "").trim();
  if (!/^\d+$/.test(cleaned)) return Number.NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parseDateInput(raw: string): Date | undefined {
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined;
  const date = new Date(`${trimmed}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function collectPreErrors(raw: CohortFormRawInput) {
  const price = parseNaira(raw.priceNaira);
  const capacity = Number(raw.capacity.trim());
  const startsAt = parseDateInput(raw.startsAt);
  const endsAt = parseDateInput(raw.endsAt);
  const defaultClassLink = raw.defaultClassLink.trim();

  const fieldErrors: CohortFieldErrors = {};
  if (!raw.priceNaira.trim()) {
    fieldErrors.priceNaira = "Price is required";
  } else if (!Number.isFinite(price)) {
    fieldErrors.priceNaira = "Price must be a whole number of naira";
  }
  if (!Number.isInteger(capacity))
    fieldErrors.capacity = "Capacity is required";
  if (!startsAt) fieldErrors.startsAt = "Start date is required";
  if (!endsAt) fieldErrors.endsAt = "End date is required";
  if (defaultClassLink) {
    const linkCheck = meetingLinkSchema.safeParse(defaultClassLink);
    if (!linkCheck.success) {
      fieldErrors.defaultClassLink =
        linkCheck.error.issues[0]?.message ?? "Invalid meeting link";
    }
  }
  return {
    price,
    capacity,
    startsAt,
    endsAt,
    defaultClassLink,
    fieldErrors,
  };
}

export function validateCohortFormValues(raw: CohortFormRawInput) {
  const pre = collectPreErrors(raw);
  const parsed = createCohortSchema.safeParse({
    title: raw.title,
    description: raw.description,
    curriculumOutline: raw.curriculumOutline,
    price: Number.isFinite(pre.price) ? pre.price : 0,
    capacity: Number.isInteger(pre.capacity) ? pre.capacity : 0,
    startsAt: pre.startsAt ?? new Date(0),
    endsAt: pre.endsAt ?? new Date(0),
    communityLink: raw.communityLink.trim() || undefined,
    coverImageKey: raw.coverImageKey.trim() || undefined,
  });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "") as
        keyof CohortFormRawInput | "price";
      const mapped: keyof CohortFormRawInput =
        key === "price" ? "priceNaira" : (key as keyof CohortFormRawInput);
      if (!pre.fieldErrors[mapped]) pre.fieldErrors[mapped] = issue.message;
    }
  }
  if (Object.keys(pre.fieldErrors).length > 0 || !parsed.success) {
    return { ok: false as const, fieldErrors: pre.fieldErrors };
  }
  return {
    ok: true as const,
    data: {
      ...parsed.data,
      defaultClassLink: pre.defaultClassLink || null,
      communityLink: parsed.data.communityLink ?? null,
      coverImageKey: parsed.data.coverImageKey ?? null,
    },
  };
}
