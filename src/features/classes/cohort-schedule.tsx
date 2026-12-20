"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { CohortHeader } from "@/components/layout/cohort-header";
import { ClassEditorDrawer } from "./class-editor";
import type { ClassFormRawInput } from "./links";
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

function ScheduleFilterDropdown({
  filter,
  filterDefs,
  onSelect,
}: Readonly<{
  filter: ScheduleFilterTab;
  filterDefs: ReadonlyArray<{
    id: ScheduleFilterTab;
    label: string;
    count: number;
  }>;
  onSelect: (filter: ScheduleFilterTab) => void;
}>) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const active = filterDefs.find((f) => f.id === filter) ?? filterDefs[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="box-border flex h-[40px] w-full items-center justify-between gap-[8px] rounded-[10px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-ink"
      >
        <span className="truncate">{active.label}</span>
        <ChevronDown
          size={16}
          strokeWidth={2}
          className={`shrink-0 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Filter classes"
          className="absolute top-[44px] right-0 left-0 z-[5] box-border flex flex-col gap-[4px] rounded-[12px] border border-line-subtle bg-surface p-[8px] shadow-popover"
        >
          {filterDefs.map((f) => {
            const selected = f.id === filter;
            return (
              <li key={f.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelect(f.id);
                    setOpen(false);
                  }}
                  className={`flex h-[36px] w-full items-center justify-between gap-[8px] rounded-[8px] px-[12px] text-left text-[14px] leading-[normal] ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary"
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="text-[13px] text-subtle">{f.count}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function ClassActionButton({
  cls,
  onSelect,
}: Readonly<{
  cls: ScheduleClassItem;
  onSelect: (id: string) => void;
}>) {
  const isPrimary = cls.status === "Missing" || cls.status === "Unavailable";
  if (cls.status === "Upcoming") {
    return (
      <Link
        href={cls.editHref}
        aria-label={cls.ariaLabel}
        className="box-border inline-flex h-[36px] min-w-[88px] flex-none items-center justify-center rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text no-underline"
      >
        {cls.action}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(cls.id)}
      aria-label={cls.ariaLabel}
      className={
        isPrimary
          ? "box-border h-[36px] min-w-[88px] flex-none cursor-pointer rounded-[8px] border-0 bg-ink px-[12px] text-[14px] leading-[normal] font-semibold text-surface"
          : "box-border h-[36px] min-w-[88px] flex-none cursor-pointer rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text"
      }
    >
      {cls.action}
    </button>
  );
}

export function CohortSchedule({
  data,
}: Readonly<{ data: CohortScheduleData }>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filter, setFilter] = useState<ScheduleFilterTab>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const classParam = searchParams.get("class");
  const editingClass =
    classParam && classParam !== "new"
      ? (data.classes.find((c) => c.id === classParam) ?? null)
      : null;
  const showClassDrawer = classParam === "new" || editingClass !== null;

  const closeClassDrawer = useCallback(() => {
    router.replace(`/dashboard/cohorts/${data.cohortId}`, { scroll: false });
  }, [router, data.cohortId]);

  const handleClassSaved = useCallback(() => {
    router.replace(`/dashboard/cohorts/${data.cohortId}`, { scroll: false });
    router.refresh();
  }, [router, data.cohortId]);

  const classEditorInitial: ClassFormRawInput = editingClass
    ? {
        title: editingClass.rawTitle,
        dateWat: editingClass.dateWat,
        timeWat: editingClass.timeWat,
        durationMinutes: editingClass.durationMinutes,
        linkMode: editingClass.meetingLink ? "custom" : "default",
        customLink: editingClass.meetingLink ?? "",
      }
    : {
        title: "",
        dateWat: "",
        timeWat: "19:00",
        durationMinutes: "120",
        linkMode: data.cohortDefaultLink ? "default" : "custom",
        customLink: "",
      };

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
            <span className="hidden text-[12px] leading-[normal] text-faint lg:inline">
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
        <div className="flex flex-col gap-[12px] border-b border-divider px-[16px] py-[12px] lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter classes"
            className="hidden max-w-full flex-wrap gap-[4px] rounded-[12px] bg-fill p-[4px] lg:flex"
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
          <div className="lg:hidden">
            <ScheduleFilterDropdown
              filter={filter}
              filterDefs={filterDefs}
              onSelect={setFilter}
            />
          </div>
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
                href={`/dashboard/cohorts/${data.cohortId}?class=new`}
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
                const attendance =
                  cls.held && cls.attendancePercent !== null ? (
                    <span className="flex items-center gap-[8px]">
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
                    </span>
                  ) : null;

                return (
                  <div key={cls.id} className="border-t border-divider">
                    {/* Mobile / tablet card */}
                    <div className="flex flex-col gap-[10px] px-[20px] py-[16px] lg:hidden">
                      <div className="flex items-start justify-between gap-[12px]">
                        <div className="flex min-w-0 items-center gap-[12px]">
                          <span className="flex w-[52px] flex-none flex-col items-center rounded-[10px] bg-fill py-[8px]">
                            <span className="text-[12px] leading-[normal] font-semibold text-muted">
                              {cls.dayShort}
                            </span>
                            <strong className="text-[20px] leading-[normal] font-bold text-ink">
                              {cls.dayNumber}
                            </strong>
                          </span>
                          <span className="flex min-w-0 flex-col gap-[2px]">
                            <strong className="truncate text-[15px] leading-[normal] font-semibold">
                              {cls.title}
                            </strong>
                            <span className="truncate text-[13px] leading-[normal] text-muted">
                              {cls.timeLabel}
                            </span>
                          </span>
                        </div>
                        <span className={BADGE_CLASSES[cls.status]}>
                          {cls.status}
                        </span>
                      </div>
                      {attendance ? (
                        <span className="flex items-center gap-[10px] text-[13px] leading-[normal] text-muted">
                          {attendance}
                        </span>
                      ) : null}
                      <ClassActionButton cls={cls} onSelect={setSelectedId} />
                    </div>

                    {/* Desktop row */}
                    <div className="hidden items-center gap-[16px] px-[20px] py-[14px] lg:flex">
                      <span className="flex w-[52px] flex-none flex-col items-center rounded-[10px] bg-fill py-[8px]">
                        <span className="text-[12px] leading-[normal] font-semibold text-muted">
                          {cls.dayShort}
                        </span>
                        <strong className="text-[20px] leading-[normal] font-bold text-ink">
                          {cls.dayNumber}
                        </strong>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-[6px]">
                        <strong className="text-[15px] leading-[normal] font-semibold">
                          {cls.title}
                        </strong>
                        <span className="flex flex-wrap items-center gap-[10px] text-[13px] leading-[normal] text-muted">
                          <span>{cls.timeLabel}</span>
                          {attendance}
                        </span>
                      </span>
                      <span className={BADGE_CLASSES[cls.status]}>
                        {cls.status}
                      </span>
                      <ClassActionButton cls={cls} onSelect={setSelectedId} />
                    </div>
                  </div>
                );
              })}
            </div>
          ))
        )}

        <p className="m-0 hidden border-t border-divider px-[20px] py-[12px] text-[13px] leading-[normal] text-subtle lg:block">
          A missing recording sends you a reminder 2 hours after class, then
          once more at 24 hours.
        </p>
      </section>

      <RecordingDrawer
        item={selectedItem}
        tutorEmail={data.tutorEmail}
        onClose={() => setSelectedId(null)}
      />

      {showClassDrawer ? (
        <ClassEditorDrawer
          key={editingClass ? editingClass.id : "new"}
          mode={editingClass ? "edit" : "create"}
          cohortId={data.cohortId}
          cohortDefaultLink={data.cohortDefaultLink}
          classId={editingClass ? editingClass.id : null}
          initial={classEditorInitial}
          onClose={closeClassDrawer}
          onSaved={handleClassSaved}
          onDeleted={handleClassSaved}
        />
      ) : null}
    </div>
  );
}
