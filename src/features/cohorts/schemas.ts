import { z } from "zod";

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
    priceKobo: z
      .number()
      .int("Price must be a whole number in kobo")
      .min(100, "Price must be at least ₦1"),
    capacity: z
      .number()
      .int("Capacity must be a whole number")
      .min(1, "Capacity must be between 1 and 500")
      .max(500, "Capacity must be between 1 and 500"),
    startsAt: z.date(),
    endsAt: z.date(),
    communityLink: communityLinkSchema.optional(),
  })
  .refine((data) => data.endsAt > data.startsAt, {
    path: ["endsAt"],
    message: "End date must be after start date",
  });

export type CreateCohortInput = z.infer<typeof createCohortSchema>;
