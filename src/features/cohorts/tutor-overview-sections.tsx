import Link from "next/link";
import {
  ArrowRight,
  MonitorPlay,
  PenLine,
  Plus,
  Receipt,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getSeatFillPercent,
  type OverviewAlert,
  type OverviewAlertKind,
  type OverviewClassItem,
  type OverviewCohortItem,
} from "./tutor-overview-data";

const ALERT_ICONS: Record<OverviewAlertKind, LucideIcon> = {
  submissions: PenLine,
  recording: MonitorPlay,
  capacity: Users,
  dispute: Receipt,
};

const COHORT_STATUS_META = {
  open: { variant: "solid", label: "Open" },
  closed: { variant: "grey", label: "Closed" },
  draft: { variant: "dashed", label: "Draft" },
} as const;

export function OverviewHeader({
  cohortsCount,
  learnersCount,
  userName,
}: Readonly<{
  cohortsCount: number;
  learnersCount: number;
  userName: string;
}>) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] leading-[1.2] tracking-[-0.01em] font-bold text-ink sm:text-[36px]">
          Welcome {userName}
        </h1>
        <p className="text-body text-muted">
          {cohortsCount} cohorts · {learnersCount} learners · times in WAT
        </p>
      </div>
      <div className="flex w-full items-center gap-3 sm:w-auto">
        <Button
          href="/dashboard/cohorts/new"
          variant="primary"
          size="md"
          className="w-full sm:w-auto"
        >
          <Plus size={16} aria-hidden="true" />
          Create cohort
        </Button>
      </div>
    </div>
  );
}

function AlertRow({ alert }: Readonly<{ alert: OverviewAlert }>) {
  const Icon = ALERT_ICONS[alert.kind];
  return (
    <div className="flex items-center gap-3.5 border-t border-divider py-3.5">
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-bg text-ink">
        <Icon size={18} aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold text-ink">{alert.title}</span>
        <span className="text-label text-muted">{alert.detail}</span>
      </div>
      <Link
        href={alert.href}
        className="inline-flex min-h-11 shrink-0 items-center text-body-sm font-semibold text-ink underline underline-offset-2 hover:text-secondary"
      >
        {alert.actionLabel}
      </Link>
    </div>
  );
}

export function OverviewAlertsCard({
  alerts,
}: Readonly<{ alerts: readonly OverviewAlert[] }>) {
  return (
    <section
      aria-labelledby="alerts-heading"
      className="flex min-w-0 flex-[3_1_420px] flex-col gap-1 rounded-[16px] border border-line-subtle bg-surface p-6"
    >
      <div className="pb-2">
        <h2 id="alerts-heading" className="text-title font-semibold text-ink">
          Alerts
        </h2>
        <p className="mt-1 text-body-sm text-muted">
          Things that need you this week
        </p>
      </div>
      {alerts.length === 0 ? (
        <p className="border-t border-divider py-4 text-body-sm text-muted">
          No alerts this week.
        </p>
      ) : (
        alerts.map((alert) => <AlertRow key={alert.id} alert={alert} />)
      )}
    </section>
  );
}

function NextClassRow({ item }: Readonly<{ item: OverviewClassItem }>) {
  return (
    <Link
      href={item.href}
      className="flex gap-3.5 border-t border-divider py-3.5 text-text hover:opacity-85"
    >
      <span
        className={`flex w-[52px] shrink-0 flex-col items-center rounded-[10px] py-1.5 ${
          item.isNext ? "bg-ink text-surface" : "bg-fill text-ink"
        }`}
      >
        <span
          className={`text-label-sm ${item.isNext ? "text-surface" : "text-muted"}`}
        >
          {item.dayShort}
        </span>
        <span className="text-title-lg font-bold">{item.dayNumber}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-body font-semibold text-ink">{item.title}</span>
        <span className="text-label text-muted">{item.timeAndCohort}</span>
        <span className="text-label text-muted">{item.tool}</span>
      </span>
    </Link>
  );
}

export function OverviewNextClassesCard({
  classes,
}: Readonly<{ classes: readonly OverviewClassItem[] }>) {
  return (
    <section
      aria-labelledby="next-classes-heading"
      className="flex min-w-0 flex-[2_1_300px] flex-col gap-1 rounded-[16px] border border-line-subtle bg-surface p-6"
    >
      <div className="pb-2">
        <h2
          id="next-classes-heading"
          className="text-title font-semibold text-ink"
        >
          Next classes
        </h2>
        <p className="mt-1 text-body-sm text-muted">Across all your cohorts</p>
      </div>
      {classes.length === 0 ? (
        <p className="border-t border-divider py-4 text-body-sm text-muted">
          No upcoming classes scheduled.
        </p>
      ) : (
        classes.map((item) => <NextClassRow key={item.id} item={item} />)
      )}
    </section>
  );
}

function CohortSeatsBar({
  paidSeats,
  capacity,
}: Readonly<{ paidSeats: number; capacity: number }>) {
  const fillPct = getSeatFillPercent(paidSeats, capacity);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-body-sm">
        <span className="text-text">Seats paid</span>
        <span className="font-semibold text-ink">
          {paidSeats} of {capacity}
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-divider"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-ink"
          style={{ width: `${fillPct}%` }}
        />
      </div>
    </div>
  );
}

function OverviewCohortCard({
  cohort,
}: Readonly<{ cohort: OverviewCohortItem }>) {
  const isDraft = cohort.status === "draft";
  const badge = COHORT_STATUS_META[cohort.status];

  return (
    <article className="flex min-w-0 flex-col gap-3.5 rounded-[16px] border border-line-subtle bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-body-lg font-semibold text-ink">{cohort.title}</h3>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </div>
      <span className="text-body-sm text-muted">{cohort.meta}</span>
      {isDraft ? (
        <span className="text-body-sm text-muted">{cohort.missingText}</span>
      ) : (
        <CohortSeatsBar
          paidSeats={cohort.paidSeats ?? 0}
          capacity={cohort.capacity ?? 0}
        />
      )}
      <Button
        href={cohort.href}
        variant={isDraft ? "primary" : "secondary"}
        size="sm"
        className="mt-auto min-h-11 self-start rounded-[10px]"
      >
        {isDraft ? "Continue editing" : "Open cohort"}
      </Button>
    </article>
  );
}

export function OverviewCohortsGrid({
  cohorts,
}: Readonly<{ cohorts: readonly OverviewCohortItem[] }>) {
  return (
    <section aria-labelledby="cohorts-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="cohorts-heading" className="text-title font-semibold text-ink">
          Cohorts
        </h2>
        <Link
          href="/dashboard/cohorts"
          className="group inline-flex min-h-11 items-center gap-1 text-label font-semibold text-ink underline-offset-2 hover:underline"
        >
          All cohorts
          <ArrowRight
            size={14}
            className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cohorts.map((cohort) => (
          <OverviewCohortCard key={cohort.id} cohort={cohort} />
        ))}
      </div>
    </section>
  );
}
