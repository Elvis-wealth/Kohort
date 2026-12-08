"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpDown,
  ChevronDown,
  Flag,
  LayoutGrid,
  PenLine,
  Plus,
  Search,
  SlidersHorizontal,
  Unlock,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  COHORT_SEAT_FILTERS,
  COHORT_SORTS,
  filterCohortsBySeats,
  searchCohorts,
  sortCohorts,
  type CohortSeatFilter,
  type CohortSort,
} from "./cohorts-list-logic";
import type {
  CohortBadgeLabel,
  CohortFilterGroup,
  CohortListRow,
} from "./tutor-overview-query";

export type CohortFilterTab = "all" | CohortFilterGroup;

const TAB_DEFS: ReadonlyArray<{
  id: CohortFilterTab;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "running", label: "Running", icon: Activity },
  { id: "open", label: "Open", icon: Unlock },
  { id: "draft", label: "Draft", icon: PenLine },
  { id: "ended", label: "Ended", icon: Flag },
];

const STATUS_BADGE_VARIANT = {
  "Enrolment closed": "grey",
  "Enrolment open": "solid",
  Draft: "dashed",
  Ended: "outline",
} as const satisfies Record<
  CohortBadgeLabel,
  "grey" | "solid" | "dashed" | "outline"
>;

export function filterCohortsByTab(
  rows: readonly CohortListRow[],
  tab: CohortFilterTab
): CohortListRow[] {
  if (tab === "all") return [...rows];
  return rows.filter((row) => row.groups.includes(tab));
}

export function getCohortTabCounts(
  rows: readonly CohortListRow[]
): Record<CohortFilterTab, number> {
  return {
    all: rows.length,
    running: rows.filter((r) => r.groups.includes("running")).length,
    open: rows.filter((r) => r.groups.includes("open")).length,
    draft: rows.filter((r) => r.groups.includes("draft")).length,
    ended: rows.filter((r) => r.groups.includes("ended")).length,
  };
}

function CohortTableRow({ row }: Readonly<{ row: CohortListRow }>) {
  return (
    <tr className="border-t border-divider">
      <td className="px-5 py-4">
        <Link
          href={row.href}
          className="flex min-w-0 max-w-[280px] flex-col gap-0.5 text-text hover:text-secondary"
        >
          <span className="truncate text-body font-semibold text-ink">
            {row.title}
          </span>
          <span className="truncate text-label text-muted">{row.dates}</span>
        </Link>
      </td>
      <td className="px-3 py-4">
        <Badge variant={STATUS_BADGE_VARIANT[row.status]}>{row.status}</Badge>
      </td>
      <td className="px-3 py-4 text-secondary">{row.week}</td>
      <td className="px-3 py-4">
        <div className="flex min-w-[110px] flex-col gap-1.5">
          <span className="font-semibold text-ink">{row.seats}</span>
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-divider"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${row.pct}%` }}
            />
          </div>
        </div>
      </td>
      <td className="px-3 py-4 text-text">{row.att}</td>
      <td className="px-3 py-4 text-text">{row.rev}</td>
      <td className="px-3 py-4 text-secondary">{row.next}</td>
      <td className="px-5 py-4 text-right">
        <Button
          href={row.href}
          variant="secondary"
          size="sm"
          className="min-h-11 rounded-[8px]"
        >
          {row.action}
        </Button>
      </td>
    </tr>
  );
}

function CohortsTabDropdown({
  activeTab,
  counts,
  onSelect,
}: Readonly<{
  activeTab: CohortFilterTab;
  counts: Record<CohortFilterTab, number>;
  onSelect: (tab: CohortFilterTab) => void;
}>) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeDef = TAB_DEFS.find((t) => t.id === activeTab) ?? TAB_DEFS[0];
  const ActiveIcon = activeDef.icon;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div ref={menuRef} className="relative min-w-0 flex-1 sm:flex-none">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border border-line bg-surface px-3 text-body-sm font-semibold text-ink sm:w-72"
      >
        <span className="flex min-w-0 items-center gap-2">
          <ActiveIcon
            size={16}
            className="shrink-0 text-muted"
            aria-hidden="true"
          />
          <span className="truncate">{activeDef.label}</span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-muted transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-label="Filter cohorts"
          className="absolute top-full right-0 left-0 z-20 mt-1 flex flex-col gap-0.5 rounded-[12px] border border-line-subtle bg-surface p-1.5 shadow-sm"
        >
          {TAB_DEFS.map((t) => {
            const selected = t.id === activeTab;
            const Icon = t.icon;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onSelect(t.id);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center gap-2 rounded-[8px] px-2.5 text-body-sm ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary hover:bg-bg"
                  }`}
                >
                  <Icon
                    size={16}
                    className="shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <span className="flex-1 text-left">{t.label}</span>
                  <span className="text-label text-muted">{counts[t.id]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function SortMenu({
  sortBy,
  onSelect,
}: Readonly<{
  sortBy: CohortSort;
  onSelect: (sort: CohortSort) => void;
}>) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition-all duration-150 hover:border-ink hover:bg-ink hover:text-surface active:scale-95"
        aria-label="Sort"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <ArrowUpDown size={16} aria-hidden="true" />
      </button>
      {open ? (
        <ul
          role="menu"
          aria-label="Sort cohorts"
          className="absolute top-full right-0 z-20 mt-1 flex min-w-[160px] flex-col gap-0.5 rounded-[12px] border border-line-subtle bg-surface p-1.5 shadow-sm"
        >
          {COHORT_SORTS.map((s) => {
            const selected = s.id === sortBy;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelect(s.id);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-body-sm ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary hover:bg-bg"
                  }`}
                >
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function FilterMenu({
  seatFilter,
  onSelect,
}: Readonly<{
  seatFilter: CohortSeatFilter;
  onSelect: (filter: CohortSeatFilter) => void;
}>) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition-all duration-150 hover:border-ink hover:bg-ink hover:text-surface active:scale-95"
        aria-label="Filter"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
      </button>
      {open ? (
        <ul
          role="menu"
          aria-label="Filter cohorts by seats"
          className="absolute top-full right-0 z-20 mt-1 flex min-w-[160px] flex-col gap-0.5 rounded-[12px] border border-line-subtle bg-surface p-1.5 shadow-sm"
        >
          {COHORT_SEAT_FILTERS.map((f) => {
            const selected = f.id === seatFilter;
            return (
              <li key={f.id}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onSelect(f.id);
                    setOpen(false);
                  }}
                  className={`flex h-9 w-full items-center rounded-[8px] px-2.5 text-left text-body-sm ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary hover:bg-bg"
                  }`}
                >
                  {f.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function CohortsTable({
  rows,
  hasAnyCohorts,
}: Readonly<{
  rows: readonly CohortListRow[];
  hasAnyCohorts: boolean;
}>) {
  return (
    <section className="w-full min-w-0 overflow-hidden rounded-[16px] border border-line-subtle bg-surface">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse text-body-sm">
          <thead>
            <tr className="bg-surface-alt text-left text-muted">
              <th className="px-5 py-3.5 font-medium">Cohort</th>
              <th className="px-3 py-3.5 font-medium">Status</th>
              <th className="px-3 py-3.5 font-medium">Progress</th>
              <th className="px-3 py-3.5 font-medium">Seats paid</th>
              <th className="px-3 py-3.5 font-medium">Avg attendance</th>
              <th className="px-3 py-3.5 font-medium">Avg reviewed</th>
              <th className="px-3 py-3.5 font-medium">Next</th>
              <th className="relative px-5 py-3.5">
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {!hasAnyCohorts ? (
              <tr className="border-t border-divider">
                <td colSpan={8} className="px-5 py-16 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-fill text-muted">
                      <Users size={24} aria-hidden="true" />
                    </div>
                    <p className="text-body font-semibold text-ink">
                      No cohort created yet
                    </p>
                    <Button
                      href="/dashboard/cohorts/new"
                      variant="primary"
                      size="md"
                    >
                      <Plus size={16} aria-hidden="true" />
                      Create new Cohort
                    </Button>
                  </div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr className="border-t border-divider">
                <td colSpan={8} className="px-5 py-12 text-center text-muted">
                  No cohorts match your filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => <CohortTableRow key={row.id} row={row} />)
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CohortsList({
  rows,
}: Readonly<{ rows: readonly CohortListRow[] }>) {
  const [tab, setTab] = useState<CohortFilterTab>("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<CohortSort>("newest");
  const [seatFilter, setSeatFilter] = useState<CohortSeatFilter>("all");
  const counts = getCohortTabCounts(rows);
  const tabbedRows = filterCohortsByTab(rows, tab);
  const visibleRows = sortCohorts(
    searchCohorts(filterCohortsBySeats(tabbedRows, seatFilter), query),
    sortBy
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 px-[clamp(16px,3vw,40px)] pt-6 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[36px] leading-[1.2] tracking-[-0.01em] font-bold text-ink">
            Cohorts
          </h1>
          <p className="text-body text-muted">
            Overview of every cohort you have running{" "}
            <br className="sm:hidden" />
            or have run
          </p>
        </div>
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <CohortsTabDropdown
            activeTab={tab}
            counts={counts}
            onSelect={setTab}
          />
          <div className="flex items-center gap-2 sm:hidden">
            <FilterMenu seatFilter={seatFilter} onSelect={setSeatFilter} />
            <SortMenu sortBy={sortBy} onSelect={setSortBy} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:flex-none">
            <Search
              size={16}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search cohorts"
              aria-label="Search cohorts"
              className="h-10 w-full rounded-[10px] bg-surface pl-9 pr-3 text-body-sm text-ink placeholder:text-subtle sm:w-72"
            />
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <FilterMenu seatFilter={seatFilter} onSelect={setSeatFilter} />
            <SortMenu sortBy={sortBy} onSelect={setSortBy} />
          </div>
        </div>
      </div>

      <CohortsTable rows={visibleRows} hasAnyCohorts={rows.length > 0} />

      <p className="text-label text-muted">
        Averages use the PRD 3.2 rules: attendance = classes attended ÷ classes
        held; reviewed = assignments reviewed ÷ assignments posted.
      </p>
    </div>
  );
}
