import type { CohortStatus, VideoTool } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatNaira } from "./format";

export type KohortPageState =
  "open" | "sold-out" | "closed" | "paused" | "cancelled" | "not-found";

export interface CurriculumWeekItem {
  week: string;
  topic: string;
}

export interface OtherOpenCohort {
  title: string;
  startsLabel: string;
  href: string;
}

export interface PublicKohortPageData {
  state: Exclude<KohortPageState, "not-found">;
  tutorSlug: string;
  cohortSlug: string;
  title: string;
  description: string;
  coverImageUrl: string | null;
  priceFormatted: string;
  seatsLeftLabel: string;
  datesLabel: string;
  startsLabel: string;
  scheduleSummary: string;
  formatLabel: string;
  curriculum: readonly CurriculumWeekItem[];
  tutorName: string;
  tutorFirstName: string;
  tutorInitials: string;
  checkoutHref: string;
  otherOpenCohort: OtherOpenCohort | null;
}

const WAT_TZ = "Africa/Lagos";
const FMT_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TZ,
  day: "numeric",
  month: "short",
});
const FMT_DAY = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TZ,
  weekday: "short",
});
const FMT_HOUR = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TZ,
  hour: "numeric",
  hour12: true,
});

const TOOL_LABELS: Record<VideoTool, string> = {
  GOOGLE_MEET: "Google Meet",
  ZOOM: "Zoom",
  TEAMS: "Microsoft Teams",
};

function fmtDate(d: Date): string {
  return FMT_DATE.format(d).replace("Sept", "Sep");
}

export function resolveKohortPageState(
  status: CohortStatus,
  paidSeatsCount: number,
  capacity: number,
  endsAt: Date,
  now: Date = new Date()
): KohortPageState {
  if (status === "DRAFT") return "not-found";
  if (status === "CANCELLED") return "cancelled";
  if (status === "PAUSED") return "paused";
  if (status === "CLOSED" || endsAt <= now) return "closed";
  if (paidSeatsCount >= capacity) return "sold-out";
  return "open";
}

export function parseCurriculumWeeks(outline: string): CurriculumWeekItem[] {
  const lines = outline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return [];

  return lines.map((line, index) => {
    const weekMatch = /^(Week\s+\d+)\s*[:\-–—]\s*(.+)$/i.exec(line);
    if (weekMatch) {
      return { week: weekMatch[1], topic: weekMatch[2].trim() };
    }
    const stripped = line.replace(/^\d+[.)]\s*/, "");
    return { week: `Week ${index + 1}`, topic: stripped };
  });
}

export function formatClassScheduleSummary(
  classes: readonly { startsAt: Date }[]
): string {
  if (classes.length === 0) return "Schedule announced after enrolment";
  const days: string[] = [];
  for (const cls of classes) {
    const day = FMT_DAY.format(cls.startsAt);
    if (!days.includes(day)) days.push(day);
    if (days.length >= 2) break;
  }
  const time = FMT_HOUR.format(classes[0].startsAt);
  const dayText =
    days.length === 2 ? `${days[0]} and ${days[1]}` : (days[0] ?? "Weekly");
  return `${dayText}, ${time} WAT`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export async function getPublicKohortPageData(
  tutorSlug: string,
  cohortSlug: string,
  now: Date = new Date()
): Promise<PublicKohortPageData | null> {
  const tutor = await prisma.user.findUnique({
    where: { slug: tutorSlug },
    select: { id: true, slug: true, name: true },
  });
  if (!tutor || !tutor.slug) return null;

  const cohort = await prisma.cohort.findUnique({
    where: { tutorId_slug: { tutorId: tutor.id, slug: cohortSlug } },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      coverImageKey: true,
      curriculumOutline: true,
      price: true,
      capacity: true,
      paidSeatsCount: true,
      startsAt: true,
      endsAt: true,
      status: true,
      classes: {
        where: { cancelledAt: null },
        orderBy: { startsAt: "asc" },
        take: 4,
        select: { startsAt: true, videoTool: true },
      },
    },
  });
  if (!cohort) return null;

  const state = resolveKohortPageState(
    cohort.status,
    cohort.paidSeatsCount,
    cohort.capacity,
    cohort.endsAt,
    now
  );
  if (state === "not-found") return null;

  let otherOpenCohort: OtherOpenCohort | null = null;
  if (state === "sold-out") {
    const other = await prisma.cohort.findFirst({
      where: {
        tutorId: tutor.id,
        id: { not: cohort.id },
        status: "OPEN",
        endsAt: { gt: now },
      },
      orderBy: { startsAt: "asc" },
      select: {
        slug: true,
        title: true,
        startsAt: true,
        paidSeatsCount: true,
        capacity: true,
      },
    });
    if (other && other.paidSeatsCount < other.capacity) {
      otherOpenCohort = {
        title: other.title,
        startsLabel: `starts ${fmtDate(other.startsAt)}`,
        href: `/${tutor.slug}/${other.slug}`,
      };
    }
  }

  const tutorName = tutor.name?.trim() || "Kohorts Tutor";
  const tutorFirstName = tutorName.split(/\s+/)[0] || tutorName;
  const seatsLeft = Math.max(0, cohort.capacity - cohort.paidSeatsCount);
  const firstTool = cohort.classes[0]?.videoTool;

  return {
    state,
    tutorSlug: tutor.slug,
    cohortSlug: cohort.slug,
    title: cohort.title,
    description: cohort.description,
    coverImageUrl: cohort.coverImageKey,
    priceFormatted: formatNaira(cohort.price),
    seatsLeftLabel: `${seatsLeft} of ${cohort.capacity}`,
    datesLabel: `${fmtDate(cohort.startsAt)} to ${fmtDate(cohort.endsAt)}`,
    startsLabel: fmtDate(cohort.startsAt),
    scheduleSummary: formatClassScheduleSummary(cohort.classes),
    formatLabel: firstTool
      ? `Live on ${TOOL_LABELS[firstTool]}`
      : "Live online classes",
    curriculum: parseCurriculumWeeks(cohort.curriculumOutline),
    tutorName,
    tutorFirstName,
    tutorInitials: getInitials(tutorName),
    checkoutHref: `/${tutor.slug}/${cohort.slug}/checkout`,
    otherOpenCohort,
  };
}
