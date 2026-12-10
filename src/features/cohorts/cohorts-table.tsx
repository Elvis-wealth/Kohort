"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import type { CohortBadgeLabel, CohortListRow } from "./tutor-overview-query";

const BADGE_CLASSES: Record<CohortBadgeLabel, string> = {
  "Enrolment closed":
    "inline-block rounded-full bg-fill px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-strong",
  "Enrolment open":
    "inline-block rounded-full bg-ink px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-surface",
  Draft:
    "inline-block rounded-full border border-dashed border-faint px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-secondary",
  Ended:
    "inline-block rounded-full border border-line px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-muted",
};

function CohortsEmptyState() {
  return (
    <section className="overflow-hidden rounded-[16px] border border-line-subtle bg-surface px-[20px] py-[48px]">
      <div className="flex flex-col items-center gap-[16px] text-center">
        <p className="m-0 text-[15px] leading-[normal] font-semibold text-ink">
          No cohorts yet
        </p>
        <Link
          href="/dashboard/cohorts/new"
          className="box-border inline-flex h-[44px] items-center gap-[8px] rounded-[10px] bg-ink px-[18px] text-[15px] leading-[normal] font-semibold text-surface no-underline"
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Create New Cohort
        </Link>
      </div>
    </section>
  );
}

const COHORT_COLUMNS: readonly ResponsiveTableColumn<CohortListRow>[] = [
  {
    header: "Cohort",
    headerClassName: "px-[20px] py-[14px] font-medium",
    cellClassName: "px-[20px] py-[16px]",
    cell: (row) => (
      <Link
        href={row.href}
        className="flex flex-col gap-[2px] text-text no-underline hover:text-secondary"
      >
        <span className="text-[15px] font-semibold">{row.title}</span>
        <span className="text-[13px] text-subtle">{row.dates}</span>
      </Link>
    ),
  },
  {
    header: "Status",
    cell: (row) => (
      <span className={BADGE_CLASSES[row.status]}>{row.status}</span>
    ),
  },
  {
    header: "Progress",
    cellClassName: "px-3 py-4 text-secondary",
    cell: (row) => row.week,
  },
  {
    header: "Seats paid",
    cell: (row) => (
      <div className="flex min-w-[110px] flex-col gap-[6px]">
        <span className="font-semibold">{row.seats}</span>
        <div className="h-[4px] rounded-full bg-divider" aria-hidden="true">
          <div
            className="h-full rounded-full bg-ink"
            style={{ width: `${row.pct}%` }}
          />
        </div>
      </div>
    ),
  },
  {
    header: "Avg attendance",
    cell: (row) => row.att,
  },
  {
    header: "Avg reviewed",
    cell: (row) => row.rev,
  },
  {
    header: "Next",
    cellClassName: "px-3 py-4 text-secondary",
    cell: (row) => row.next,
  },
  {
    header: <span className="sr-only">Open</span>,
    headerClassName: "relative px-[20px] py-[14px]",
    cellClassName: "px-[20px] py-[16px] text-right",
    cell: (row) => (
      <Link
        href={row.href}
        className="box-border inline-flex h-[36px] items-center rounded-[8px] border border-line px-[14px] text-[14px] font-semibold text-ink no-underline"
      >
        {row.action}
      </Link>
    ),
  },
];

function renderCohortCard(row: CohortListRow) {
  return (
    <Link
      href={row.href}
      className="flex flex-col gap-[12px] px-[20px] py-[16px] text-text no-underline"
    >
      <div className="flex min-w-0 flex-col gap-[2px]">
        <span className="truncate text-[16px] leading-[normal] font-semibold text-ink">
          {row.title}
        </span>
        <span className="truncate text-[13px] leading-[normal] text-subtle">
          {row.dates}
        </span>
      </div>
      <div className="flex items-center justify-between gap-[12px]">
        <span className={BADGE_CLASSES[row.status]}>{row.status}</span>
        <span className="text-[14px] leading-[normal] font-semibold">
          {row.seats}
        </span>
      </div>
      <div className="h-[4px] rounded-full bg-divider" aria-hidden="true">
        <div
          className="h-full rounded-full bg-ink"
          style={{ width: `${row.pct}%` }}
        />
      </div>
    </Link>
  );
}

export function CohortsTable({
  totalCount,
  rows,
}: Readonly<{
  totalCount: number;
  rows: readonly CohortListRow[];
}>) {
  if (totalCount === 0) {
    return <CohortsEmptyState />;
  }

  return (
    <ResponsiveTable
      items={rows}
      columns={COHORT_COLUMNS}
      renderCard={renderCohortCard}
      getKey={(row) => row.id}
      minWidth="880px"
      emptyState={
        <p className="m-0 text-[14px] text-muted">
          No cohorts match your filters.
        </p>
      }
    />
  );
}
