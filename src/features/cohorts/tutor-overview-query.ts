import type { Cohort, CohortStatus, VideoTool } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  getSeatFillPercent,
  type OverviewAlert,
  type OverviewClassItem,
  type OverviewCohortItem,
  type OverviewCohortStatus,
  type TutorOverviewData,
} from "./tutor-overview-data";

export type CohortFilterGroup = "running" | "open" | "draft" | "ended";
export type CohortBadgeLabel =
  "Enrolment closed" | "Enrolment open" | "Draft" | "Ended";

export interface CohortListRow {
  id: string;
  title: string;
  dates: string;
  startsAtIso: string;
  status: CohortBadgeLabel;
  week: string;
  seats: string;
  paidSeatsCount: number;
  capacity: number;
  pct: number;
  att: string;
  rev: string;
  next: string;
  needsAttention: boolean;
  action: "Open" | "Edit";
  href: string;
  groups: readonly CohortFilterGroup[];
}

const WAT_TZ = "Africa/Lagos";
const FMT_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TZ,
  day: "numeric",
  month: "short",
});
const FMT_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TZ,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});
const FMT_DAY = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TZ,
  weekday: "short",
});
const FMT_DAY_NUM = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TZ,
  day: "numeric",
});
const FMT_WEEKDAY_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TZ,
  weekday: "short",
  day: "numeric",
  month: "short",
});

const VIDEO_TOOL_LABELS: Record<VideoTool, string> = {
  GOOGLE_MEET: "Google Meet",
  ZOOM: "Zoom",
  TEAMS: "Microsoft Teams",
};

function formatShortDateWat(date: Date): string {
  return FMT_DATE.format(date).replace("Sept", "Sep");
}

function formatTimeRangeWat(startsAt: Date, durationMinutes: number): string {
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  return `${FMT_TIME.format(startsAt)} to ${FMT_TIME.format(endsAt)}`;
}

function toOverviewStatus(status: CohortStatus): OverviewCohortStatus {
  if (status === "OPEN") return "open";
  if (status === "DRAFT") return "draft";
  return "closed";
}

function getDraftMissingText(cohort: {
  communityLink: string | null;
  _count: { classes: number };
}): string {
  const missing: string[] = [];
  if (cohort._count.classes === 0) missing.push("class schedule");
  if (!cohort.communityLink) missing.push("community link");
  return missing.length > 0
    ? `Missing: ${missing.join(", ")}`
    : "Ready to publish";
}

function mapCohortToOverviewItem(
  cohort: Cohort & { _count: { classes: number } }
): OverviewCohortItem {
  const status = toOverviewStatus(cohort.status);
  if (status === "draft") {
    return {
      id: cohort.id,
      title: cohort.title,
      status,
      meta: `Starts ${FMT_DATE.format(cohort.startsAt)} · not published`,
      missingText: getDraftMissingText(cohort),
      href: `/dashboard/cohorts/${cohort.id}/edit`,
    };
  }
  return {
    id: cohort.id,
    title: cohort.title,
    status,
    meta: `${FMT_DATE.format(cohort.startsAt)} to ${FMT_DATE.format(cohort.endsAt)}`,
    paidSeats: cohort.paidSeatsCount,
    capacity: cohort.capacity,
    href: `/dashboard/cohorts/${cohort.id}`,
  };
}

function mapClassToOverviewItem(
  item: {
    id: string;
    title: string;
    startsAt: Date;
    durationMinutes: number;
    videoTool: VideoTool;
    cohort: { title: string };
  },
  isNext: boolean
): OverviewClassItem {
  return {
    id: item.id,
    dayShort: FMT_DAY.format(item.startsAt),
    dayNumber: FMT_DAY_NUM.format(item.startsAt),
    title: item.title,
    timeAndCohort: `${formatTimeRangeWat(item.startsAt, item.durationMinutes)} · ${item.cohort.title}`,
    tool: VIDEO_TOOL_LABELS[item.videoTool],
    href: "/dashboard/classes",
    isNext,
  };
}

function buildOverviewAlerts(
  cohorts: readonly {
    id: string;
    title: string;
    paidSeatsCount: number;
    capacity: number;
  }[]
): OverviewAlert[] {
  return cohorts
    .filter((c) => c.paidSeatsCount > c.capacity)
    .map((c) => {
      const over = c.paidSeatsCount - c.capacity;
      const noun = over === 1 ? "learner" : "learners";
      return {
        id: `over-capacity-${c.id}`,
        kind: "capacity" as const,
        title: `${over} ${noun} over capacity`,
        detail: `${c.title}: paid seats (${c.paidSeatsCount}) exceed capacity (${c.capacity})`,
        actionLabel: "Learners",
        href: "/dashboard/learners",
      };
    });
}

export async function getTutorOverviewData(
  tutorId: string
): Promise<TutorOverviewData> {
  const now = new Date();
  const [cohorts, upcomingClasses] = await Promise.all([
    prisma.cohort.findMany({
      where: { tutorId, status: { in: ["OPEN", "CLOSED", "DRAFT"] } },
      orderBy: { startsAt: "asc" },
      include: { _count: { select: { classes: true } } },
    }),
    prisma.classSession.findMany({
      where: {
        cohort: { tutorId },
        cancelledAt: null,
        startsAt: { gte: now },
      },
      orderBy: { startsAt: "asc" },
      take: 3,
      include: { cohort: { select: { title: true } } },
    }),
  ]);

  const learnersCount = cohorts.reduce((sum, c) => sum + c.paidSeatsCount, 0);
  return {
    cohortsCount: cohorts.length,
    learnersCount,
    unreadNotifications: 0,
    alerts: buildOverviewAlerts(cohorts),
    nextClasses: upcomingClasses.map((item, idx) =>
      mapClassToOverviewItem(item, idx === 0)
    ),
    cohorts: cohorts.map(mapCohortToOverviewItem),
  };
}

function getCohortProgressLabel(
  startsAt: Date,
  endsAt: Date,
  status: CohortStatus,
  now: Date
): string {
  if (status === "DRAFT") return "Not started";
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;
  const total = Math.max(
    1,
    Math.ceil((endsAt.getTime() - startsAt.getTime()) / msPerWeek)
  );
  if (endsAt <= now) return `${total} of ${total} weeks`;
  if (startsAt > now) return `Starts in ${total}w`;
  const current = Math.min(
    total,
    Math.floor((now.getTime() - startsAt.getTime()) / msPerWeek) + 1
  );
  return `Week ${current} of ${total}`;
}

function getCohortGroupsAndBadge(
  status: CohortStatus,
  endsAt: Date,
  now: Date
): { badge: CohortBadgeLabel; groups: CohortFilterGroup[] } {
  if (status === "DRAFT") return { badge: "Draft", groups: ["draft"] };
  if (endsAt <= now || status === "CANCELLED")
    return { badge: "Ended", groups: ["ended"] };
  if (status === "OPEN")
    return { badge: "Enrolment open", groups: ["running", "open"] };
  return { badge: "Enrolment closed", groups: ["running"] };
}

function getNextLabel(
  badge: CohortBadgeLabel,
  nextStart: Date | undefined
): string {
  if (badge === "Ended") return "Cohort ended";
  if (nextStart) {
    const dayDate = FMT_WEEKDAY_DATE.format(nextStart).replace(",", "");
    return `${dayDate}, ${FMT_TIME.format(nextStart)}`;
  }
  return badge === "Draft" ? "Add a class schedule" : "No upcoming class";
}

function mapCohortRow(
  cohort: Cohort & { classes: { startsAt: Date }[] },
  now: Date
): CohortListRow {
  const { badge, groups } = getCohortGroupsAndBadge(
    cohort.status,
    cohort.endsAt,
    now
  );
  const isDraft = badge === "Draft";
  return {
    id: cohort.id,
    title: cohort.title,
    dates: isDraft
      ? `Starts ${formatShortDateWat(cohort.startsAt)}`
      : `${formatShortDateWat(cohort.startsAt)} to ${formatShortDateWat(cohort.endsAt)}`,
    startsAtIso: cohort.startsAt.toISOString(),
    status: badge,
    week: getCohortProgressLabel(
      cohort.startsAt,
      cohort.endsAt,
      cohort.status,
      now
    ),
    seats: `${cohort.paidSeatsCount} of ${cohort.capacity}`,
    paidSeatsCount: cohort.paidSeatsCount,
    capacity: cohort.capacity,
    pct: getSeatFillPercent(cohort.paidSeatsCount, cohort.capacity),
    att: isDraft ? "Not started" : "—",
    rev: isDraft ? "Not started" : "—",
    next: getNextLabel(badge, cohort.classes[0]?.startsAt),
    needsAttention: cohort.paidSeatsCount > cohort.capacity,
    action: isDraft ? "Edit" : "Open",
    href: isDraft
      ? `/dashboard/cohorts/${cohort.id}/edit`
      : `/dashboard/cohorts/${cohort.id}`,
    groups,
  };
}

export async function getTutorCohortsList(
  tutorId: string
): Promise<CohortListRow[]> {
  const now = new Date();
  const cohorts = await prisma.cohort.findMany({
    where: { tutorId },
    orderBy: { startsAt: "desc" },
    include: {
      classes: {
        where: { cancelledAt: null, startsAt: { gte: now } },
        orderBy: { startsAt: "asc" },
        take: 1,
        select: { startsAt: true },
      },
    },
  });
  return cohorts.map((c) => mapCohortRow(c, now));
}
