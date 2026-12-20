"use client";

import Link from "next/link";
import type { CohortBadgeLabel } from "@/features/cohorts/tutor-overview-query";

export type CohortSectionTab =
  | "schedule"
  | "learners"
  | "attendance"
  | "assignments"
  | "review"
  | "announcements";

export interface CohortHeaderProps {
  cohortId: string;
  title: string;
  status: CohortBadgeLabel;
  metaLine: string;
  active: CohortSectionTab;
  learnersCount: number;
  assignmentsCount?: number;
  reviewQueueCount?: number;
  showCancelButton?: boolean;
}

const BADGE_CLASSES: Record<CohortBadgeLabel, string> = {
  "Enrolment closed":
    "rounded-full bg-fill px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-strong",
  "Enrolment open":
    "rounded-full bg-ink px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-surface",
  Draft:
    "rounded-full border border-dashed border-faint px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-secondary",
  Ended:
    "rounded-full border border-line px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-muted",
};

export function CohortHeader({
  cohortId,
  title,
  status,
  metaLine,
  active,
  learnersCount,
  assignmentsCount = 0,
  reviewQueueCount = 0,
  showCancelButton = true,
}: Readonly<CohortHeaderProps>) {
  const tabs: ReadonlyArray<{
    id: CohortSectionTab;
    label: string;
    href: string;
  }> = [
    {
      id: "schedule",
      label: "Schedule",
      href: `/dashboard/cohorts/${cohortId}`,
    },
    {
      id: "learners",
      label: `Learners ${learnersCount}`,
      href: `/dashboard/cohorts/${cohortId}/learners`,
    },
    {
      id: "attendance",
      label: "Attendance",
      href: `/dashboard/cohorts/${cohortId}/attendance`,
    },
    {
      id: "assignments",
      label: `Assignments ${assignmentsCount}`,
      href: `/dashboard/cohorts/${cohortId}/assignments`,
    },
    {
      id: "review",
      label: `Review queue ${reviewQueueCount}`,
      href: `/dashboard/submissions`,
    },
    {
      id: "announcements",
      label: "Announcements",
      href: `/dashboard/cohorts/${cohortId}/announcements`,
    },
  ];

  return (
    <div className="flex w-full flex-col gap-[20px] tracking-[-0.0075em] text-text">
      <nav
        aria-label="Breadcrumb"
        className="flex gap-[8px] text-[14px] leading-[normal] text-muted"
      >
        <Link href="/dashboard/cohorts" className="text-muted underline">
          Cohorts
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-ink">{title}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-[16px]">
        <div className="flex flex-col gap-[8px]">
          <div className="flex flex-wrap items-center gap-[12px]">
            <h1 className="m-0 text-[32px] leading-[normal] font-bold tracking-[-0.01em] text-ink">
              {title}
            </h1>
            <span className={BADGE_CLASSES[status]}>{status}</span>
          </div>
          <p className="m-0 text-[14px] leading-[normal] text-muted">
            {metaLine}
          </p>
        </div>

        <div className="flex w-full flex-col gap-[8px] lg:w-auto lg:flex-row">
          <Link
            href={`/dashboard/cohorts/${cohortId}/edit`}
            className="box-border inline-flex h-[40px] w-full items-center justify-center rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink no-underline lg:w-auto"
          >
            Edit cohort
          </Link>
          <Link
            href={`/dashboard/cohorts/${cohortId}?class=new`}
            className="box-border inline-flex h-[40px] w-full items-center justify-center rounded-[10px] bg-ink px-[14px] text-[14px] leading-[normal] font-semibold text-surface no-underline lg:w-auto"
          >
            Add class
          </Link>
          {showCancelButton ? (
            <Link
              href={`/dashboard/cohorts/${cohortId}/edit#danger-zone`}
              className="box-border inline-flex h-[40px] w-full items-center justify-center rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink no-underline lg:w-auto"
            >
              Cancel cohort
            </Link>
          ) : null}
        </div>
      </div>

      <nav
        aria-label="Cohort sections"
        className="flex flex-wrap gap-[4px] border-b border-line-subtle"
      >
        {tabs.map((tab) => {
          const isCurrent = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={isCurrent ? "page" : undefined}
              className={
                isCurrent
                  ? "border-b-2 border-ink p-[12px] text-[14px] leading-[normal] font-semibold text-ink no-underline"
                  : "p-[12px] text-[14px] leading-[normal] text-muted no-underline hover:text-ink"
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
