"use client";

import Link from "next/link";
import { useState } from "react";
import { CohortHeader } from "@/components/layout/cohort-header";
import { RecordingDrawer } from "./recording-drawer";
import type {
  CohortScheduleData,
  RecordingStatus,
  ScheduleClassItem,
  ScheduleWeekGroup,
} from "./schedule-query";

function groupScheduleByWeek(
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

export type ScheduleFilterTab = "all" | "held" | "up" | "need";

const BADGE_CLASSES: Record<RecordingStatus, string> = {
  Attached:
    "rounded-full bg-fill px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-strong",
  "Link pasted":
    "rounded-full bg-fill px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-strong",
  Missing:
    "rounded-full bg-ink px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-surface",
  Unavailable:
    "rounded-full border border-dashed border-faint px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-secondary",
  Upcoming:
    "rounded-full border border-line px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold whitespace-nowrap text-muted",
};

export function filterScheduleClasses(
  classes: readonly ScheduleClassItem[],
  filter: ScheduleFilterTab
): ScheduleClassItem[] {
  switch (filter) {
    case "held":
      return classes.filter((c) => c.held);
    case "up":
      return classes.filter((c) => !c.held);
    case "need":
      return classes.filter(
        (c) => c.status === "Missing" || c.status === "Unavailable"
      );
    case "all":
    default:
      return [...classes];
  }
}

export function CohortSchedule({
  data,
}: Readonly<{ data: CohortScheduleData }>) {
  const [filter, setFilter] = useState<ScheduleFilterTab>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visibleClasses = filterScheduleClasses(data.classes, filter);
  const weeks = groupScheduleByWeek(data.classes, visibleClasses);
  const selectedItem = data.classes.find((c) => c.id === selectedId) ?? null;

  const filterDefs: ReadonlyArray<{
    id: ScheduleFilterTab;
    label: string;
    count: number;
  }> = [
    { id: "all", label: "All", count: data.classes.length },
    {
      id: "held",
      label: "Held",
      count: data.classes.filter((c) => c.held).length,
    },
    {
      id: "up",
      label: "Upcoming",
      count: data.classes.filter((c) => !c.held).length,
    },
    {
      id: "need",
      label: "Needs recording",
      count: data.classes.filter(
        (c) => c.status === "Missing" || c.status === "Unavailable"
      ).length,
    },
  ];

  return (
    <div className="box-border flex flex-col gap-[20px] px-[clamp(16px,3vw,40px)] pt-[24px] pb-[48px] tracking-[-0.0075em] text-text">
      <CohortHeader
        cohortId={data.cohortId}
        title={data.title}
        status={data.status}
        metaLine={data.metaLine}
        active="schedule"
        learnersCount={data.learnersCount}
        showCancelButton={data.showCancelButton}
      />

      <div className="grid grid-cols-2 gap-[12px] lg:grid-cols-4">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-[4px] rounded-[14px] border border-line-subtle bg-surface p-[16px]"
          >
            <span className="text-[13px] leading-[normal] text-muted">
              {stat.label}
            </span>
            <strong className="text-[26px] leading-[normal] font-bold tracking-[-0.01em] text-text">
              {stat.value}
            </strong>
            <span className="text-[12px] leading-[normal] text-faint">
              {stat.note}
            </span>
          </div>
        ))}
      </div>

      {data.attention.length > 0 ? (
        <section
          aria-labelledby="needs-recording-heading"
          className="flex flex-col gap-[4px] rounded-[16px] border border-ink bg-surface px-[20px] py-[16px]"
        >
          <h2
            id="needs-recording-heading"
            className="m-0 mb-[8px] text-[16px] leading-[normal] font-semibold text-text"
          >
            {data.attention.length === 1
              ? "1 recording needs you"
              : `${data.attention.length} recordings need you`}
          </h2>
          {data.attention.map((item) => (
            <div
              key={item.classId}
              className="flex flex-wrap items-center justify-between gap-[12px] border-t border-divider py-[10px]"
            >
              <span className="flex flex-col gap-[2px]">
                <strong className="text-[15px] leading-[normal] font-semibold">
                  {item.title}
                </strong>
                <span className="text-[13px] leading-[normal] text-muted">
                  {item.why}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedId(item.classId)}
                className="h-[40px] flex-none cursor-pointer rounded-[10px] border-0 bg-ink px-[14px] text-[14px] leading-[normal] font-semibold text-surface"
              >
                {item.action}
              </button>
            </div>
          ))}
        </section>
      ) : null}

      <section className="overflow-hidden rounded-[16px] border border-line-subtle bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-[12px] border-b border-divider px-[16px] py-[12px]">
          <div
            role="tablist"
            aria-label="Filter classes"
            className="flex max-w-full flex-wrap gap-[4px] rounded-[12px] bg-fill p-[4px]"
          >
            {filterDefs.map((tab) => {
              const selected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(tab.id)}
                  className={
                    selected
                      ? "h-[32px] cursor-pointer rounded-[8px] border-0 bg-surface px-[12px] text-[13px] leading-[normal] font-semibold text-ink shadow-segment"
                      : "h-[32px] cursor-pointer rounded-[8px] border-0 bg-transparent px-[12px] text-[13px] leading-[normal] font-semibold text-secondary"
                  }
                >
                  {tab.label}
                  <span className="ml-[4px] font-medium text-faint">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="text-[13px] leading-[normal] text-muted">
            Recordings stay in your Google Drive. Kohorts stores no video.
          </span>
        </div>

        {weeks.length === 0 ? (
          <div className="flex flex-col items-center gap-[12px] px-[20px] py-[40px] text-center">
            <p className="m-0 text-[15px] leading-[normal] font-semibold text-ink">
              {data.classes.length === 0
                ? "No classes scheduled yet"
                : "No classes match this filter"}
            </p>
            {data.classes.length === 0 ? (
              <Link
                href={`/dashboard/cohorts/${data.cohortId}/classes/new`}
                className="box-border inline-flex h-[40px] items-center rounded-[10px] bg-ink px-[14px] text-[14px] leading-[normal] font-semibold text-surface no-underline"
              >
                Add class
              </Link>
            ) : null}
          </div>
        ) : (
          weeks.map((week) => (
            <div key={week.weekNumber}>
              <div className="flex justify-between border-t border-divider bg-bg-raised px-[20px] py-[10px] text-[13px] leading-[normal]">
                <strong className="font-semibold">{week.label}</strong>
                <span className="text-faint">{week.range}</span>
              </div>
              {week.items.map((cls) => {
                const isPrimary =
                  cls.status === "Missing" || cls.status === "Unavailable";
                return (
                  <div
                    key={cls.id}
                    className="flex flex-wrap items-center gap-[16px] border-t border-divider px-[20px] py-[14px] sm:flex-nowrap"
                  >
                    <span className="flex w-[48px] flex-none flex-col items-center">
                      <span className="text-[12px] leading-[normal] text-faint">
                        {cls.dayShort}
                      </span>
                      <strong className="text-[20px] leading-[normal] font-bold">
                        {cls.dayNumber}
                      </strong>
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col gap-[6px]">
                      <strong className="text-[15px] leading-[normal] font-semibold">
                        {cls.title}
                      </strong>
                      <span className="flex flex-wrap items-center gap-[10px] text-[13px] leading-[normal] text-muted">
                        <span>{cls.timeLabel}</span>
                        {cls.held && cls.attendancePercent !== null ? (
                          <>
                            <span
                              className="h-[4px] w-[80px] overflow-hidden rounded-[2px] bg-line-subtle"
                              aria-hidden="true"
                            >
                              <span
                                className="block h-full bg-ink"
                                style={{ width: `${cls.attendancePercent}%` }}
                              />
                            </span>
                            <span>{cls.attendancePercent}% attended</span>
                          </>
                        ) : null}
                      </span>
                    </span>

                    <span className={BADGE_CLASSES[cls.status]}>
                      {cls.status}
                    </span>

                    {cls.status === "Upcoming" ? (
                      <Link
                        href={cls.editHref}
                        aria-label={cls.ariaLabel}
                        className="box-border inline-flex h-[36px] min-w-[88px] flex-none items-center justify-center rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text no-underline"
                      >
                        {cls.action}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSelectedId(cls.id)}
                        aria-label={cls.ariaLabel}
                        className={
                          isPrimary
                            ? "box-border h-[36px] min-w-[88px] flex-none cursor-pointer rounded-[8px] border-0 bg-ink px-[12px] text-[14px] leading-[normal] font-semibold text-surface"
                            : "box-border h-[36px] min-w-[88px] flex-none cursor-pointer rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text"
                        }
                      >
                        {cls.action}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}

        <p className="m-0 border-t border-divider px-[20px] py-[12px] text-[13px] leading-[normal] text-subtle">
          A missing recording sends you a reminder 2 hours after class, then
          once more at 24 hours.
        </p>
      </section>

      <RecordingDrawer
        item={selectedItem}
        tutorEmail={data.tutorEmail}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
