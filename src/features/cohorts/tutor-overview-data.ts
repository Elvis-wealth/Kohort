export type OverviewAlertKind =
  "submissions" | "recording" | "capacity" | "dispute";

export interface OverviewAlert {
  id: string;
  kind: OverviewAlertKind;
  title: string;
  detail: string;
  actionLabel: string;
  href: string;
}

export interface OverviewClassItem {
  id: string;
  dayShort: string;
  dayNumber: string;
  title: string;
  timeAndCohort: string;
  tool: string;
  href: string;
  isNext?: boolean;
}

export type OverviewCohortStatus = "open" | "closed" | "draft";

export interface OverviewCohortItem {
  id: string;
  title: string;
  status: OverviewCohortStatus;
  meta: string;
  paidSeats?: number;
  capacity?: number;
  missingText?: string;
  href: string;
}

export interface TutorOverviewData {
  cohortsCount: number;
  learnersCount: number;
  unreadNotifications: number;
  alerts: readonly OverviewAlert[];
  nextClasses: readonly OverviewClassItem[];
  cohorts: readonly OverviewCohortItem[];
}

export function getSeatFillPercent(
  paidSeats: number,
  capacity: number
): number {
  if (capacity <= 0 || paidSeats <= 0) return 0;
  return Math.min(100, Math.round((paidSeats / capacity) * 100));
}

export const SAMPLE_OVERVIEW_DATA: TutorOverviewData = {
  cohortsCount: 4,
  learnersCount: 126,
  unreadNotifications: 4,
  alerts: [
    {
      id: "alert-1",
      kind: "submissions",
      title: "18 submissions not reviewed",
      detail:
        "UI/UX Bootcamp, Cohort 4 ends in 7 days. 9 learners would qualify once these are reviewed.",
      actionLabel: "Review",
      href: "/dashboard/submissions",
    },
    {
      id: "alert-2",
      kind: "recording",
      title: "Recording not attached",
      detail: "Cohort 4, Week 5 class on Thu 3 Dec",
      actionLabel: "Attach",
      href: "/dashboard/classes",
    },
    {
      id: "alert-3",
      kind: "capacity",
      title: "1 learner over capacity",
      detail:
        "Product Design, Cohort 2: a bank transfer cleared after its seat hold ended",
      actionLabel: "Learners",
      href: "/dashboard/learners",
    },
    {
      id: "alert-4",
      kind: "dispute",
      title: "1 payment disputed",
      detail: "₦150,000 from Cohort 4. The learner's access is paused.",
      actionLabel: "Earnings",
      href: "/dashboard/earnings",
    },
  ],
  nextClasses: [
    {
      id: "class-1",
      dayShort: "Tue",
      dayNumber: "8",
      title: "Week 6: Usability testing",
      timeAndCohort: "7:00 to 9:00 PM · UI/UX Bootcamp, Cohort 4",
      tool: "Google Meet",
      href: "/dashboard/classes",
      isNext: true,
    },
    {
      id: "class-2",
      dayShort: "Thu",
      dayNumber: "10",
      title: "Week 6: Testing review",
      timeAndCohort: "7:00 to 8:30 PM · UI/UX Bootcamp, Cohort 4",
      tool: "Google Meet",
      href: "/dashboard/classes",
    },
    {
      id: "class-3",
      dayShort: "Sat",
      dayNumber: "12",
      title: "Week 3: Prototyping",
      timeAndCohort: "10:00 AM to 12:00 PM · Product Design, Cohort 2",
      tool: "Zoom",
      href: "/dashboard/classes",
    },
  ],
  cohorts: [
    {
      id: "cohort-4",
      title: "UI/UX Bootcamp, Cohort 4",
      status: "closed",
      meta: "3 Nov to 13 Dec · Week 5 of 6",
      paidSeats: 85,
      capacity: 100,
      href: "/dashboard/cohorts",
    },
    {
      id: "cohort-2",
      title: "Product Design, Cohort 2",
      status: "open",
      meta: "24 Nov to 2 Feb · Week 2 of 10",
      paidSeats: 41,
      capacity: 40,
      href: "/dashboard/cohorts",
    },
    {
      id: "cohort-5",
      title: "UI/UX Bootcamp, Cohort 5",
      status: "draft",
      meta: "Starts 12 Jan · not published",
      missingText: "Missing: class schedule, community link",
      href: "/dashboard/cohorts",
    },
  ],
};
