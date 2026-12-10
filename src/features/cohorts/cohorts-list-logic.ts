import type { CohortListRow } from "./tutor-overview-query";

export type CohortSort = "newest" | "oldest" | "learners" | "name-asc";

export const COHORT_SORTS: ReadonlyArray<{ id: CohortSort; label: string }> = [
  { id: "newest", label: "Start date, newest first" },
  { id: "oldest", label: "Start date, oldest first" },
  { id: "learners", label: "Most learners" },
  { id: "name-asc", label: "Name, A to Z" },
];

export type CohortStartsFilter = "any" | "next-3-months" | "started";

export interface CohortFilters {
  starts: CohortStartsFilter;
  openSeats: boolean;
  needsAttention: boolean;
}

export const DEFAULT_COHORT_FILTERS: CohortFilters = {
  starts: "any",
  openSeats: false,
  needsAttention: false,
};

function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function isSubsequence(query: string, target: string): boolean {
  let i = 0;
  for (const char of target) {
    if (char === query[i]) i += 1;
    if (i === query.length) return true;
  }
  return i === query.length;
}

export function fuzzyMatch(query: string, text: string): boolean {
  const q = normalizeForSearch(query);
  if (!q) return true;
  const t = normalizeForSearch(text);
  if (t.includes(q)) return true;
  return isSubsequence(q, t);
}

export function searchCohorts(
  rows: readonly CohortListRow[],
  query: string
): CohortListRow[] {
  const trimmed = query.trim();
  if (!trimmed) return [...rows];
  return rows.filter((row) => fuzzyMatch(trimmed, `${row.title} ${row.dates}`));
}

function byString(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  return x < y ? -1 : x > y ? 1 : 0;
}

function byDate(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortCohorts(
  rows: readonly CohortListRow[],
  sortBy: CohortSort
): CohortListRow[] {
  const sorted = [...rows];
  switch (sortBy) {
    case "oldest":
      return sorted.sort((a, b) => byDate(a.startsAtIso, b.startsAtIso));
    case "name-asc":
      return sorted.sort((a, b) => byString(a.title, b.title));
    case "learners":
      return sorted.sort((a, b) => b.paidSeatsCount - a.paidSeatsCount);
    case "newest":
    default:
      return sorted.sort((a, b) => byDate(b.startsAtIso, a.startsAtIso));
  }
}

export const COHORTS_PAGE_SIZE = 5;

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): T[] {
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function getPageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function countActiveFilters(filters: CohortFilters): number {
  let count = 0;
  if (filters.starts !== "any") count += 1;
  if (filters.openSeats) count += 1;
  if (filters.needsAttention) count += 1;
  return count;
}

export function applyCohortFilters(
  rows: readonly CohortListRow[],
  filters: CohortFilters,
  now: Date = new Date()
): CohortListRow[] {
  const nowMs = now.getTime();
  const threeMonthsMs = nowMs + 90 * 24 * 60 * 60 * 1000;
  return rows.filter((row) => {
    const startMs = Date.parse(row.startsAtIso);
    if (
      filters.starts === "next-3-months" &&
      !(startMs > nowMs && startMs <= threeMonthsMs)
    ) {
      return false;
    }
    if (filters.starts === "started" && !(startMs <= nowMs)) {
      return false;
    }
    if (filters.openSeats && !(row.paidSeatsCount < row.capacity)) {
      return false;
    }
    if (filters.needsAttention && !row.needsAttention) {
      return false;
    }
    return true;
  });
}
