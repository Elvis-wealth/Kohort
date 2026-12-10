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
  Unlock,
  type LucideIcon,
} from "lucide-react";
import {
  CohortsFilterChips,
  CohortsFiltersButton,
} from "./cohorts-filters-popover";
import {
  applyCohortFilters,
  COHORTS_PAGE_SIZE,
  COHORT_SORTS,
  DEFAULT_COHORT_FILTERS,
  getPageCount,
  paginate,
  searchCohorts,
  sortCohorts,
  type CohortFilters,
  type CohortSort,
} from "./cohorts-list-logic";
import { CohortsTable } from "./cohorts-table";
import type { CohortFilterGroup, CohortListRow } from "./tutor-overview-query";

export type CohortFilterTab = "all" | CohortFilterGroup;

const TAB_DEFS: ReadonlyArray<{
  id: CohortFilterTab;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "running", label: "Running", icon: Activity },
  { id: "open", label: "Enrolment open", icon: Unlock },
  { id: "draft", label: "Draft", icon: PenLine },
  { id: "ended", label: "Ended", icon: Flag },
];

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
        className="box-border flex h-[44px] w-full items-center justify-between gap-[8px] rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink"
      >
        <span className="flex min-w-0 items-center gap-[8px]">
          <ActiveIcon
            size={16}
            strokeWidth={2}
            className="shrink-0 text-muted"
            aria-hidden="true"
          />
          <span className="truncate">{activeDef.label}</span>
        </span>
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
          aria-label="Filter cohorts"
          className="absolute top-[48px] right-0 left-0 z-[5] box-border flex flex-col gap-[4px] rounded-[12px] border border-line-subtle bg-surface p-[8px] shadow-popover"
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
                  className={`flex h-[40px] w-full items-center gap-[8px] rounded-[8px] px-[12px] text-left text-[14px] leading-[normal] ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary"
                  }`}
                >
                  <Icon
                    size={16}
                    strokeWidth={2}
                    className="shrink-0 text-muted"
                    aria-hidden="true"
                  />
                  <span className="flex-1">{t.label}</span>
                  <span className="text-[13px] text-subtle">
                    {counts[t.id]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function SearchField({
  query,
  onChange,
  fullWidth = false,
}: Readonly<{
  query: string;
  onChange: (value: string) => void;
  fullWidth?: boolean;
}>) {
  return (
    <label
      className={`relative inline-flex items-center ${fullWidth ? "w-full" : ""}`}
    >
      <span className="pointer-events-none absolute left-[12px] inline-flex text-faint">
        <Search size={16} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="sr-only">Search cohorts</span>
      <input
        type="search"
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search cohorts"
        className={`box-border h-[40px] rounded-[10px] border border-line bg-surface pr-[12px] pl-[36px] text-[14px] leading-[normal] font-normal text-text ${
          fullWidth ? "w-full" : "w-[240px]"
        }`}
      />
    </label>
  );
}

function SortDropdown({
  value,
  onChange,
  fullWidth = false,
  iconOnly = false,
}: Readonly<{
  value: CohortSort;
  onChange: (value: CohortSort) => void;
  fullWidth?: boolean;
  iconOnly?: boolean;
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
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-label={iconOnly ? "Sort" : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`box-border inline-flex h-[40px] cursor-pointer items-center rounded-[10px] border border-line bg-surface text-[14px] leading-[normal] font-semibold text-text ${
          iconOnly
            ? "w-[40px] justify-center px-0"
            : `gap-[8px] px-[12px] ${fullWidth ? "w-full" : ""}`
        }`}
      >
        <ArrowUpDown size={16} strokeWidth={2} aria-hidden="true" />
        {iconOnly ? null : "Sort"}
      </button>
      {open ? (
        <ul
          role="menu"
          aria-label="Sort cohorts"
          className="absolute top-[48px] right-0 z-[5] box-border flex min-w-[220px] flex-col gap-[4px] rounded-[12px] border border-line-subtle bg-surface p-[8px] shadow-popover"
        >
          {COHORT_SORTS.map((opt) => {
            const selected = opt.id === value;
            return (
              <li key={opt.id}>
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onChange(opt.id);
                    setOpen(false);
                  }}
                  className={`flex h-[36px] w-full items-center rounded-[8px] px-[12px] text-left text-[13px] leading-[normal] ${
                    selected
                      ? "bg-fill font-semibold text-ink"
                      : "font-medium text-secondary"
                  }`}
                >
                  {opt.label}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function CohortsList({
  rows,
}: Readonly<{ rows: readonly CohortListRow[] }>) {
  const [tab, setTab] = useState<CohortFilterTab>("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<CohortSort>("newest");
  const [filters, setFilters] = useState<CohortFilters>(DEFAULT_COHORT_FILTERS);
  const [page, setPage] = useState(1);

  const counts = getCohortTabCounts(rows);
  const visibleRows = sortCohorts(
    searchCohorts(
      applyCohortFilters(filterCohortsByTab(rows, tab), filters),
      query
    ),
    sortBy
  );
  const totalPages = getPageCount(visibleRows.length, COHORTS_PAGE_SIZE);
  const safePage = Math.min(page, totalPages);
  const pageRows = paginate(visibleRows, safePage, COHORTS_PAGE_SIZE);
  const rangeStart =
    visibleRows.length === 0 ? 0 : (safePage - 1) * COHORTS_PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * COHORTS_PAGE_SIZE, visibleRows.length);

  const handleTabChange = (next: CohortFilterTab) => {
    setTab(next);
    setPage(1);
  };
  const handleQueryChange = (next: string) => {
    setQuery(next);
    setPage(1);
  };
  const handleSortChange = (next: CohortSort) => {
    setSortBy(next);
    setPage(1);
  };
  const handleFiltersChange = (next: CohortFilters) => {
    setFilters(next);
    setPage(1);
  };
  const handleClearFilters = () => {
    setFilters(DEFAULT_COHORT_FILTERS);
    setPage(1);
  };

  return (
    <div className="box-border flex min-h-[960px] flex-col gap-[24px] px-[clamp(16px,3vw,40px)] pt-[24px] pb-[48px] tracking-[-0.0075em] text-text">
      <div className="flex flex-wrap items-end justify-between gap-[12px]">
        <div className="flex flex-col gap-[8px]">
          <h1 className="m-0 text-[clamp(28px,5vw,36px)] leading-[normal] font-bold tracking-[-0.01em] text-ink">
            Cohorts
          </h1>
          <p className="m-0 text-[15px] leading-[normal] text-muted">
            Every cohort you have run or are running
          </p>
        </div>
        <Link
          href="/dashboard/cohorts/new"
          className="box-border inline-flex h-[44px] w-full items-center justify-center gap-[8px] rounded-[10px] bg-ink px-[18px] text-[15px] leading-[normal] font-semibold text-surface no-underline xl:w-auto"
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Create New Cohort
        </Link>
      </div>

      <div className="flex flex-col gap-[12px]">
        <div className="hidden items-center justify-between gap-[12px] xl:flex">
          <div
            role="tablist"
            aria-label="Filter cohorts"
            className="inline-flex max-w-full gap-[4px] rounded-[12px] bg-bg-inset p-[4px]"
          >
            {TAB_DEFS.map((t) => {
              const selected = tab === t.id;
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(t.id)}
                  className={
                    selected
                      ? "inline-flex h-[36px] cursor-pointer items-center gap-[8px] rounded-[8px] border-0 bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink shadow-segment"
                      : "inline-flex h-[36px] cursor-pointer items-center gap-[8px] rounded-[8px] border-0 bg-transparent px-[14px] text-[14px] leading-[normal] font-medium text-muted"
                  }
                >
                  <Icon
                    size={16}
                    strokeWidth={2}
                    className={selected ? "text-ink" : "text-muted"}
                    aria-hidden="true"
                  />
                  {t.label}
                  <span className="ml-[4px] font-medium text-subtle">
                    {counts[t.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-[8px]">
            <SearchField query={query} onChange={handleQueryChange} />
            <CohortsFiltersButton
              filters={filters}
              onApply={handleFiltersChange}
              onClearAll={handleClearFilters}
            />
            <SortDropdown value={sortBy} onChange={handleSortChange} />
          </div>
        </div>

        <div className="flex flex-col gap-[12px] md:hidden">
          <CohortsTabDropdown
            activeTab={tab}
            counts={counts}
            onSelect={handleTabChange}
          />
          <div className="flex items-center gap-[8px]">
            <div className="min-w-0 flex-1">
              <CohortsFiltersButton
                filters={filters}
                onApply={handleFiltersChange}
                onClearAll={handleClearFilters}
                fullWidth
              />
            </div>
            <div className="min-w-0 flex-1">
              <SortDropdown
                value={sortBy}
                onChange={handleSortChange}
                fullWidth
              />
            </div>
          </div>
          <SearchField query={query} onChange={handleQueryChange} fullWidth />
        </div>

        <div className="hidden flex-col gap-[12px] md:flex xl:hidden">
          <CohortsTabDropdown
            activeTab={tab}
            counts={counts}
            onSelect={handleTabChange}
          />
          <div className="flex items-center gap-[8px]">
            <div className="min-w-0 flex-1">
              <SearchField
                query={query}
                onChange={handleQueryChange}
                fullWidth
              />
            </div>
            <CohortsFiltersButton
              filters={filters}
              onApply={handleFiltersChange}
              onClearAll={handleClearFilters}
              iconOnly
            />
            <SortDropdown value={sortBy} onChange={handleSortChange} iconOnly />
          </div>
        </div>

        <CohortsFilterChips
          filters={filters}
          onChange={handleFiltersChange}
          onClearAll={handleClearFilters}
        />
      </div>

      <CohortsTable totalCount={rows.length} rows={pageRows} />

      {totalPages > 1 ? (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-[12px]"
        >
          <p className="m-0 text-[13px] leading-[normal] text-subtle">
            Showing {rangeStart}–{rangeEnd} of {visibleRows.length}
          </p>
          <div className="flex flex-wrap items-center gap-[4px]">
            <button
              type="button"
              onClick={() => setPage(safePage - 1)}
              disabled={safePage === 1}
              className="box-border h-[36px] cursor-pointer rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-current={n === safePage ? "page" : undefined}
                onClick={() => setPage(n)}
                className={
                  n === safePage
                    ? "box-border h-[36px] min-w-[36px] cursor-pointer rounded-[8px] border-0 bg-ink px-[10px] text-[14px] leading-[normal] font-semibold text-surface"
                    : "box-border h-[36px] min-w-[36px] cursor-pointer rounded-[8px] border border-line bg-surface px-[10px] text-[14px] leading-[normal] font-semibold text-text"
                }
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(safePage + 1)}
              disabled={safePage === totalPages}
              className="box-border h-[36px] cursor-pointer rounded-[8px] border border-line bg-surface px-[12px] text-[14px] leading-[normal] font-semibold text-text disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
