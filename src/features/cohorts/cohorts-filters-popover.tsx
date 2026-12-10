"use client";

import { useEffect, useRef, useState } from "react";
import { ListFilter } from "lucide-react";
import {
  countActiveFilters,
  DEFAULT_COHORT_FILTERS,
  type CohortFilters,
  type CohortStartsFilter,
} from "./cohorts-list-logic";

interface FilterChip {
  key: string;
  label: string;
  removeLabel: string;
  onRemove: () => void;
}

function buildFilterChips(
  filters: CohortFilters,
  onChange: (next: CohortFilters) => void
): FilterChip[] {
  const chips: FilterChip[] = [];
  if (filters.starts === "next-3-months") {
    chips.push({
      key: "starts-3m",
      label: "Starts in the next 3 months",
      removeLabel: "Remove filter: starts in the next 3 months",
      onRemove: () => onChange({ ...filters, starts: "any" }),
    });
  } else if (filters.starts === "started") {
    chips.push({
      key: "starts-started",
      label: "Already started",
      removeLabel: "Remove filter: already started",
      onRemove: () => onChange({ ...filters, starts: "any" }),
    });
  }
  if (filters.openSeats) {
    chips.push({
      key: "open-seats",
      label: "Has open seats",
      removeLabel: "Remove filter: has open seats",
      onRemove: () => onChange({ ...filters, openSeats: false }),
    });
  }
  if (filters.needsAttention) {
    chips.push({
      key: "needs-attention",
      label: "Needs attention",
      removeLabel: "Remove filter: needs attention",
      onRemove: () => onChange({ ...filters, needsAttention: false }),
    });
  }
  return chips;
}

const STARTS_OPTIONS: ReadonlyArray<{
  value: CohortStartsFilter;
  label: string;
}> = [
  { value: "any", label: "Any time" },
  { value: "next-3-months", label: "In the next 3 months" },
  { value: "started", label: "Already started" },
];

export function CohortsFiltersButton({
  filters,
  onApply,
  onClearAll,
  fullWidth = false,
  iconOnly = false,
}: Readonly<{
  filters: CohortFilters;
  onApply: (next: CohortFilters) => void;
  onClearAll: () => void;
  fullWidth?: boolean;
  iconOnly?: boolean;
}>) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CohortFilters>(filters);
  const containerRef = useRef<HTMLDivElement>(null);
  const activeCount = countActiveFilters(filters);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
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

  function handleToggle() {
    if (!open) setDraft(filters);
    setOpen((prev) => !prev);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={iconOnly ? "Filters" : undefined}
        aria-expanded={open}
        onClick={handleToggle}
        className={`box-border inline-flex h-[40px] cursor-pointer items-center rounded-[10px] border border-line bg-surface text-[14px] leading-[normal] font-semibold text-text ${
          iconOnly
            ? "relative w-[40px] justify-center px-0"
            : `gap-[8px] px-[12px] ${fullWidth ? "w-full justify-between" : ""}`
        }`}
      >
        {iconOnly ? (
          <>
            <ListFilter size={16} strokeWidth={2} aria-hidden="true" />
            {activeCount > 0 ? (
              <span className="absolute top-[2px] right-[2px] box-border inline-flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-ink px-[3px] text-[10px] leading-[normal] text-surface">
                {activeCount}
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-[8px]">
              <ListFilter size={16} strokeWidth={2} aria-hidden="true" />
              Filters
            </span>
            {activeCount > 0 ? (
              <span className="box-border inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-full bg-ink px-[6px] text-[12px] leading-[normal] text-surface">
                {activeCount}
              </span>
            ) : null}
          </>
        )}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Filters"
          className={`absolute top-[48px] z-[5] box-border flex w-[300px] flex-col gap-[14px] rounded-[14px] border border-line-subtle bg-surface p-[16px] shadow-popover ${
            fullWidth ? "left-0" : "right-0"
          }`}
        >
          <fieldset className="m-0 flex flex-col gap-[8px] border-0 p-0">
            <legend className="mb-[8px] p-0 text-[12px] leading-[normal] font-semibold text-muted">
              Starts
            </legend>
            {STARTS_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-[10px] text-[13px] leading-[normal] text-secondary"
              >
                <input
                  type="radio"
                  name="st"
                  checked={draft.starts === opt.value}
                  onChange={() => setDraft({ ...draft, starts: opt.value })}
                  className="m-0 h-[18px] w-[18px] shrink-0 accent-ink"
                />
                {opt.label}
              </label>
            ))}
          </fieldset>

          <fieldset className="m-0 flex flex-col gap-[8px] border-0 border-t border-divider pt-[12px] pr-0 pb-0 pl-0">
            <legend className="mb-[8px] p-0 text-[12px] leading-[normal] font-semibold text-muted">
              Show only
            </legend>
            <label className="flex items-center gap-[10px] text-[13px] leading-[normal] text-secondary">
              <input
                type="checkbox"
                checked={draft.openSeats}
                onChange={(e) =>
                  setDraft({ ...draft, openSeats: e.target.checked })
                }
                className="m-0 h-[18px] w-[18px] shrink-0 accent-ink"
              />
              Has open seats
            </label>
            <label className="flex items-center gap-[10px] text-[13px] leading-[normal] text-secondary">
              <input
                type="checkbox"
                checked={draft.needsAttention}
                onChange={(e) =>
                  setDraft({ ...draft, needsAttention: e.target.checked })
                }
                className="m-0 h-[18px] w-[18px] shrink-0 accent-ink"
              />
              Needs attention (backlog or missing recordings)
            </label>
          </fieldset>

          <div className="flex justify-between gap-[8px] border-t border-divider pt-[12px]">
            <button
              type="button"
              onClick={() => {
                setDraft(DEFAULT_COHORT_FILTERS);
                onClearAll();
                setOpen(false);
              }}
              className="h-[36px] cursor-pointer border-0 bg-transparent px-[12px] text-[13px] leading-[normal] font-semibold underline"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(draft);
                setOpen(false);
              }}
              className="h-[36px] cursor-pointer rounded-[8px] border-0 bg-ink px-[14px] text-[13px] leading-[normal] font-semibold text-surface"
            >
              Apply
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CohortsFilterChips({
  filters,
  onChange,
  onClearAll,
}: Readonly<{
  filters: CohortFilters;
  onChange: (next: CohortFilters) => void;
  onClearAll: () => void;
}>) {
  const chips = buildFilterChips(filters, onChange);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-[8px] text-[13px] leading-[normal]">
      <span className="text-muted">Filtered by:</span>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex h-[28px] items-center gap-[4px] rounded-full bg-fill pr-[6px] pl-[10px] font-semibold"
        >
          {chip.label}
          <button
            type="button"
            aria-label={chip.removeLabel}
            onClick={chip.onRemove}
            className="h-[20px] w-[20px] cursor-pointer border-0 bg-transparent text-[14px] leading-[normal]"
          >
            ×
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="cursor-pointer border-0 bg-transparent text-[13px] leading-[normal] font-semibold underline"
      >
        Clear all
      </button>
    </div>
  );
}
