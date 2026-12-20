import type { CohortStatus, VideoTool } from "@prisma/client";
import type { CohortBadgeLabel } from "@/features/cohorts/tutor-overview-query";
import { prisma } from "@/lib/prisma";
import { formatUtcToWatDateInput, formatUtcToWatTimeInput } from "./links";

export type RecordingStatus =
  "Attached" | "Link pasted" | "Missing" | "Unavailable" | "Upcoming";

export interface ScheduleClassItem {
  id: string;
  weekNumber: number;
  dayShort: string;
  dayNumber: string;
  dateShort: string;
  title: string;
  rawTitle: string;
  dateWat: string;
  timeWat: string;
  durationMinutes: string;
  meetingLink: string | null;
  timeLabel: string;
  whenRange: string;
  held: boolean;
  attendancePercent: number | null;
  status: RecordingStatus;
  action: "View" | "Attach" | "Re-attach" | "Edit";
  ariaLabel: string;
  sourceLabel: string;
  fileLabel: string;
  sharingLabel: string;
  editHref: string;
}

export interface ScheduleWeekGroup {
  weekNumber: number;
  label: string;
  range: string;
  items: ScheduleClassItem[];
}

export interface ScheduleAttentionItem {
  classId: string;
  title: string;
  why: string;
  action: "Attach recording" | "Re-attach";
}

export interface ScheduleStatCard {
  label: string;
  value: string;
  note: string;
}

export interface CohortScheduleData {
  cohortId: string;
  title: string;
  status: CohortBadgeLabel;
  metaLine: string;
  cohortDefaultLink: string | null;
  learnersCount: number;
  showCancelButton: boolean;
  stats: readonly ScheduleStatCard[];
  attention: readonly ScheduleAttentionItem[];
  classes: readonly ScheduleClassItem[];
  tutorEmail: string;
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
const FMT_DAY_NUM = new Intl.DateTimeFormat("en-GB", {
  timeZone: WAT_TZ,
  day: "numeric",
});
const FMT_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: WAT_TZ,
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const VIDEO_LABELS: Record<VideoTool, string> = {
  GOOGLE_MEET: "Google Meet",
  ZOOM: "Zoom",
  TEAMS: "Microsoft Teams",
};

function fmtDate(d: Date): string {
  return FMT_DATE.format(d).replace("Sept", "Sep");
}

function getBadgeLabel(
  status: CohortStatus,
  endsAt: Date,
  now: Date
): CohortBadgeLabel {
  if (status === "DRAFT") return "Draft";
  if (endsAt <= now || status === "CANCELLED") return "Ended";
  return status === "OPEN" ? "Enrolment open" : "Enrolment closed";
}

function getProgressMeta(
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
  if (startsAt > now) return `Starts ${fmtDate(startsAt)}`;
  const current = Math.min(
    total,
    Math.floor((now.getTime() - startsAt.getTime()) / msPerWeek) + 1
  );
  return `Week ${current} of ${total}`;
}

function inferToolFromUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.includes("meet.google.com")) return "Google Meet";
  if (url.includes("zoom.us")) return "Zoom";
  if (url.includes("teams.microsoft.com")) return "Microsoft Teams";
  return null;
}

function inferCommunityFromUrl(url: string | null): string | null {
  if (!url) return null;
  if (url.includes("whatsapp.com")) return "WhatsApp community";
  if (url.includes("discord.gg") || url.includes("discord.com"))
    return "Discord community";
  return "Community link";
}

function getRecordingStatus(
  cls: {
    startsAt: Date;
    durationMinutes: number;
    driveFileId: string | null;
    recordingUrl: string | null;
  },
  now: Date
): RecordingStatus {
  const endMs = cls.startsAt.getTime() + cls.durationMinutes * 60_000;
  if (endMs > now.getTime()) return "Upcoming";
  if (cls.driveFileId) return "Attached";
  if (cls.recordingUrl) return "Link pasted";
  return "Missing";
}

function getActionForStatus(
  status: RecordingStatus
): "View" | "Attach" | "Re-attach" | "Edit" {
  if (status === "Upcoming") return "Edit";
  if (status === "Missing") return "Attach";
  if (status === "Unavailable") return "Re-attach";
  return "View";
}

function stripWeekPrefix(title: string): string {
  return title.replace(/^Week\s+\d+:\s*/i, "");
}

function formatWhenRange(startsAt: Date, durationMinutes: number): string {
  const endsAt = new Date(startsAt.getTime() + durationMinutes * 60_000);
  const startTime = FMT_TIME.format(startsAt).replace(/\s+(AM|PM)$/, "");
  const endTime = FMT_TIME.format(endsAt);
  return `${FMT_DAY.format(startsAt)} ${fmtDate(startsAt)}, ${startTime} to ${endTime}`;
}

export interface RawScheduleInput {
  cohort: {
    id: string;
    title: string;
    status: CohortStatus;
    startsAt: Date;
    endsAt: Date;
    paidSeatsCount: number;
    defaultClassLink: string | null;
    communityLink: string | null;
  };
  tutorEmail: string;
  classes: readonly {
    id: string;
    title: string;
    startsAt: Date;
    durationMinutes: number;
    videoTool: VideoTool;
    meetingLink?: string | null;
    driveFileId: string | null;
    recordingUrl: string | null;
  }[];
}

export function buildCohortScheduleViewModel(
  input: RawScheduleInput,
  now: Date = new Date()
): CohortScheduleData {
  const { cohort, tutorEmail } = input;
  const msPerWeek = 7 * 24 * 60 * 60 * 1000;

  const classes: ScheduleClassItem[] = input.classes.map((cls) => {
    const status = getRecordingStatus(cls, now);
    const action = getActionForStatus(status);
    const weekNum = Math.max(
      1,
      Math.floor(
        (cls.startsAt.getTime() - cohort.startsAt.getTime()) / msPerWeek
      ) + 1
    );
    const dayShort = FMT_DAY.format(cls.startsAt);
    const dayNumber = FMT_DAY_NUM.format(cls.startsAt);
    const dateShort = `${dayShort} ${fmtDate(cls.startsAt)}`;
    const cleanTitle = stripWeekPrefix(cls.title);
    const isLink = status === "Link pasted";
    const toolLabel = VIDEO_LABELS[cls.videoTool];

    return {
      id: cls.id,
      weekNumber: weekNum,
      dayShort,
      dayNumber,
      dateShort,
      title: cleanTitle,
      rawTitle: cls.title,
      dateWat: formatUtcToWatDateInput(cls.startsAt),
      timeWat: formatUtcToWatTimeInput(cls.startsAt),
      durationMinutes: String(cls.durationMinutes),
      meetingLink: cls.meetingLink ?? null,
      timeLabel: `${dateShort}, ${FMT_TIME.format(cls.startsAt)}`,
      whenRange: formatWhenRange(cls.startsAt, cls.durationMinutes),
      held: status !== "Upcoming",
      attendancePercent: null,
      status,
      action,
      ariaLabel: `${action} recording for Week ${weekNum}: ${cleanTitle}`,
      sourceLabel: isLink
        ? `Pasted link (${toolLabel})`
        : "Google Drive (Meet recording)",
      fileLabel: isLink
        ? (cls.recordingUrl ?? "Pasted link")
        : `Week ${weekNum} - Meet recording.mp4`,
      sharingLabel: isLink
        ? `Set in ${toolLabel}`
        : "Anyone with the link can view",
      editHref: `/dashboard/cohorts/${cohort.id}?class=${cls.id}`,
    };
  });

  const held = classes.filter((c) => c.held);
  const upcoming = classes.filter((c) => !c.held);
  const attached = held.filter(
    (c) => c.status === "Attached" || c.status === "Link pasted"
  );
  const pastedCount = held.filter((c) => c.status === "Link pasted").length;
  const missing = held.filter((c) => c.status === "Missing");
  const unavailable = held.filter((c) => c.status === "Unavailable");
  const needRecording = [...unavailable, ...missing];

  const attention: ScheduleAttentionItem[] = needRecording.map((c) => ({
    classId: c.id,
    title: c.title,
    why:
      c.status === "Unavailable"
        ? `${c.timeLabel} · the file was moved or deleted in your Drive`
        : c.timeLabel,
    action: c.status === "Unavailable" ? "Re-attach" : "Attach recording",
  }));

  const nextNote =
    upcoming.length > 0
      ? `${upcoming.length} to go, next ${upcoming[0].dateShort}`
      : "All scheduled classes held";

  const attachedNote =
    pastedCount === 1
      ? "1 is a pasted link"
      : pastedCount > 1
        ? `${pastedCount} are pasted links`
        : "All from Google Drive";

  const needNote =
    needRecording.length === 0
      ? "All held classes have recordings"
      : `${missing.length} missing, ${unavailable.length} unavailable`;

  const stats: ScheduleStatCard[] = [
    {
      label: "Classes held",
      value: `${held.length} of ${classes.length}`,
      note: nextNote,
    },
    {
      label: "Average attendance",
      value: "—",
      note:
        held.length === 1
          ? "Across 1 class held"
          : `Across ${held.length} classes held`,
    },
    {
      label: "Recordings attached",
      value: String(attached.length),
      note: attachedNote,
    },
    {
      label: "Need a recording",
      value: String(needRecording.length),
      note: needNote,
    },
  ];

  const metaParts = [
    `${fmtDate(cohort.startsAt)} to ${fmtDate(cohort.endsAt)}`,
    getProgressMeta(cohort.startsAt, cohort.endsAt, cohort.status, now),
    inferToolFromUrl(cohort.defaultClassLink) ??
      (input.classes[0] ? VIDEO_LABELS[input.classes[0].videoTool] : null),
    inferCommunityFromUrl(cohort.communityLink),
  ].filter((p): p is string => Boolean(p));

  const metaLine =
    cohort.status === "DRAFT"
      ? "Not Started | Not Published"
      : metaParts.join(" · ");

  return {
    cohortId: cohort.id,
    title: cohort.title,
    status: getBadgeLabel(cohort.status, cohort.endsAt, now),
    metaLine,
    cohortDefaultLink: cohort.defaultClassLink,
    learnersCount: cohort.paidSeatsCount,
    showCancelButton:
      cohort.status !== "DRAFT" && cohort.status !== "CANCELLED",
    stats,
    attention,
    classes,
    tutorEmail,
  };
}

export function groupScheduleByWeek(
  allClasses: readonly ScheduleClassItem[],
  visibleClasses: readonly ScheduleClassItem[]
): ScheduleWeekGroup[] {
  const weeks: ScheduleWeekGroup[] = [];
  for (const item of visibleClasses) {
    let group = weeks.find((w) => w.weekNumber === item.weekNumber);
    if (!group) {
      const weekAll = allClasses.filter(
        (c) => c.weekNumber === item.weekNumber
      );
      const first = weekAll[0] ?? item;
      const last = weekAll[weekAll.length - 1] ?? item;
      const range =
        first.dateShort === last.dateShort
          ? first.dateShort
          : `${first.dateShort} to ${last.dateShort}`;
      group = {
        weekNumber: item.weekNumber,
        label: `Week ${item.weekNumber}`,
        range,
        items: [],
      };
      weeks.push(group);
    }
    group.items.push(item);
  }
  return weeks;
}

export async function getCohortScheduleData(
  tutorId: string,
  tutorEmail: string,
  cohortId: string
): Promise<CohortScheduleData | null> {
  const cohort = await prisma.cohort.findFirst({
    where: { id: cohortId, tutorId },
    select: {
      id: true,
      title: true,
      status: true,
      startsAt: true,
      endsAt: true,
      paidSeatsCount: true,
      defaultClassLink: true,
      communityLink: true,
      classes: {
        where: { cancelledAt: null },
        orderBy: { startsAt: "asc" },
        select: {
          id: true,
          title: true,
          startsAt: true,
          durationMinutes: true,
          videoTool: true,
          meetingLink: true,
          driveFileId: true,
          recordingUrl: true,
        },
      },
    },
  });

  if (!cohort) return null;

  return buildCohortScheduleViewModel({
    cohort,
    tutorEmail,
    classes: cohort.classes,
  });
}
