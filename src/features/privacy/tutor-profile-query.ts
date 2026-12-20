import { prisma } from "@/lib/prisma";

export interface CohortIntegrationRow {
  id: string;
  title: string;
  classToolLabel: string;
  communityLabel: string;
  editHref: string;
}

export interface TutorProfileData {
  name: string;
  email: string;
  initials: string;
  sampleKohortPageHref: string | null;
  activeCohortsCount: number;
  linkedCohortsCount: number;
  cohortLinks: readonly CohortIntegrationRow[];
}

export function inferClassToolLabel(url: string | null): string {
  if (!url) return "Not set";
  if (url.includes("meet.google.com")) return "Google Meet";
  if (url.includes("zoom.us")) return "Zoom";
  if (url.includes("teams.microsoft.com")) return "Microsoft Teams";
  return "Custom link";
}

export function inferCommunityLabel(url: string | null): string {
  if (!url) return "Not set";
  if (url.includes("whatsapp.com")) return "WhatsApp";
  if (url.includes("discord.gg") || url.includes("discord.com"))
    return "Discord";
  return "Custom link";
}

export function computeInitials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "TU";
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export async function getTutorProfileData(
  tutorId: string
): Promise<TutorProfileData | null> {
  const now = new Date();
  const user = await prisma.user.findUnique({
    where: { id: tutorId },
    select: {
      name: true,
      email: true,
      slug: true,
      cohorts: {
        orderBy: { startsAt: "desc" },
        select: {
          id: true,
          slug: true,
          title: true,
          status: true,
          endsAt: true,
          defaultClassLink: true,
          communityLink: true,
        },
      },
    },
  });
  if (!user) return null;

  const activeCohortsCount = user.cohorts.filter(
    (c) => (c.status === "OPEN" || c.status === "CLOSED") && c.endsAt > now
  ).length;

  const firstPublished = user.cohorts.find(
    (c) => c.status === "OPEN" || c.status === "CLOSED"
  );
  const sampleKohortPageHref =
    firstPublished && user.slug ? `/${user.slug}/${firstPublished.slug}` : null;

  const cohortLinks: CohortIntegrationRow[] = user.cohorts
    .filter((c) => c.status !== "CANCELLED")
    .slice(0, 10)
    .map((c) => ({
      id: c.id,
      title: c.title,
      classToolLabel: inferClassToolLabel(c.defaultClassLink),
      communityLabel: inferCommunityLabel(c.communityLink),
      editHref: `/dashboard/cohorts/${c.id}/edit`,
    }));

  const linkedCohortsCount = user.cohorts.filter(
    (c) => Boolean(c.defaultClassLink) || Boolean(c.communityLink)
  ).length;

  const displayName = user.name?.trim() ?? "";

  return {
    name: displayName,
    email: user.email,
    initials: computeInitials(displayName, user.email),
    sampleKohortPageHref,
    activeCohortsCount,
    linkedCohortsCount,
    cohortLinks,
  };
}
