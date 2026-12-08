import type { CohortListRow } from "./tutor-overview-query";

export type CohortSort =
  "newest" | "oldest" | "title-asc" | "title-desc" | "seats-desc";

export const COHORT_SORTS: ReadonlyArray<{ id: CohortSort; label: string }> = [
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
  { id: "title-asc", label: "Title A–Z" },
  { id: "title-desc", label: "Title Z–A" },
  { id: "seats-desc", label: "Most seats" },
];

/** Lowercase, strip diacritics and non-alphanumerics for fuzzy matching. */
function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

/** True when every character of `query` appears in `target` in order. */
function isSubsequence(query: string, target: string): boolean {
  let i = 0;
  for (const char of target) {
    if (char === query[i]) i += 1;
    if (i === query.length) return true;
  }
  return i === query.length;
}

/**
 * Fuzzy match: an empty query matches everything; otherwise a match requires
 * the normalized query to be a substring of the normalized text, or a
 * subsequence of it (tolerating typos and omitted characters, e.g. "uix" → "UI/UX").
 */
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
    case "title-asc":
      return sorted.sort((a, b) => byString(a.title, b.title));
    case "title-desc":
      return sorted.sort((a, b) => byString(b.title, a.title));
    case "seats-desc":
      return sorted.sort((a, b) => b.pct - a.pct);
    case "newest":
    default:
      return sorted.sort((a, b) => byDate(b.startsAtIso, a.startsAtIso));
  }
}

export type CohortSeatFilter = "all" | "full" | "near" | "space";

export const COHORT_SEAT_FILTERS: ReadonlyArray<{
  id: CohortSeatFilter;
  label: string;
}> = [
  { id: "all", label: "All cohorts" },
  { id: "full", label: "Full" },
  { id: "near", label: "Near capacity" },
  { id: "space", label: "Has space" },
];

export function filterCohortsBySeats(
  rows: readonly CohortListRow[],
  filter: CohortSeatFilter
): CohortListRow[] {
  switch (filter) {
    case "full":
      return rows.filter((r) => r.pct >= 100);
    case "near":
      return rows.filter((r) => r.pct >= 80 && r.pct < 100);
    case "space":
      return rows.filter((r) => r.pct < 80);
    case "all":
    default:
      return [...rows];
  }
}
