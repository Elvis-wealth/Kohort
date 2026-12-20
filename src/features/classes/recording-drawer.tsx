"use client";

import { useEffect } from "react";
import { Play, X } from "lucide-react";
import type { ScheduleClassItem } from "./schedule-query";

function getDrawerMessage(item: ScheduleClassItem): string {
  if (item.status === "Unavailable") {
    return 'This recording was moved or deleted in your Google Drive, so learners see "Recording unavailable". Pick it again to fix it.';
  }
  if (item.status === "Upcoming") {
    return "This class has not happened yet. Record it in Meet, then attach it here after class.";
  }
  return "Learners who missed this class cannot catch up until you attach it.";
}

export function RecordingDrawer({
  item,
  tutorEmail,
  onClose,
}: Readonly<{
  item: ScheduleClassItem | null;
  tutorEmail: string;
  onClose: () => void;
}>) {
  useEffect(() => {
    if (!item) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isAttached =
    item.status === "Attached" || item.status === "Link pasted";

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-overlay"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="rec-drawer-title"
        className="fixed top-0 right-0 bottom-0 z-50 box-border flex w-[min(540px,92vw)] flex-col border-l border-line-subtle bg-bg tracking-[-0.0075em] text-text shadow-popover"
      >
        <header className="flex flex-none items-start justify-between gap-[16px] border-b border-line-subtle bg-surface px-[24px] py-[20px] sm:px-[28px]">
          <div className="flex min-w-0 flex-col gap-[6px]">
            <span className="text-[12px] leading-[1.4] font-semibold tracking-[0.06em] text-subtle uppercase">
              Recording · {item.whenRange}
            </span>
            <h2
              id="rec-drawer-title"
              className="m-0 text-[20px] leading-[1.3] font-semibold text-ink"
            >
              Week {item.weekNumber}: {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-[44px] w-[44px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-line-subtle bg-surface text-ink"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div
          tabIndex={0}
          className="flex min-h-0 flex-1 flex-col gap-[24px] overflow-y-auto p-[24px] sm:p-[28px]"
        >
          <div className="flex flex-col gap-[24px] rounded-[16px] border border-line-subtle bg-surface p-[24px] sm:p-[28px]">
            {isAttached ? (
              <div className="flex flex-col gap-[20px]">
                <div className="flex h-[176px] items-center justify-center rounded-[12px] bg-text">
                  <Play
                    size={44}
                    className="fill-surface text-surface"
                    aria-hidden="true"
                  />
                </div>
                <dl className="m-0 flex flex-col text-[14px] leading-[1.5]">
                  <div className="flex justify-between gap-[16px] py-[12px]">
                    <dt className="text-muted">Source</dt>
                    <dd className="m-0 text-right font-semibold">
                      {item.sourceLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[16px] border-t border-divider py-[12px]">
                    <dt className="text-muted">File</dt>
                    <dd className="m-0 truncate text-right">
                      {item.fileLabel}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-[16px] border-t border-divider py-[12px]">
                    <dt className="text-muted">Sharing</dt>
                    <dd className="m-0 text-right">{item.sharingLabel}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-[12px] pt-[4px]">
                  <button
                    type="button"
                    disabled
                    className="h-[44px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[16px] text-[14px] leading-[normal] font-semibold text-ink opacity-60"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    disabled
                    className="h-[44px] cursor-not-allowed rounded-[10px] border-0 bg-transparent px-[16px] text-[14px] leading-[normal] font-semibold text-ink underline opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-[22px]">
                <p className="m-0 text-[15px] leading-[1.65] text-secondary">
                  {getDrawerMessage(item)}
                </p>
                <ol className="m-0 flex list-none flex-col gap-[18px] p-0">
                  <li className="flex items-start gap-[14px]">
                    <span className="mt-[2px] inline-flex h-[24px] w-[24px] flex-none items-center justify-center rounded-full bg-ink text-[12px] font-bold text-surface">
                      ✓
                    </span>
                    <span className="text-[14px] leading-[1.6] text-text">
                      Google connected as {tutorEmail}
                    </span>
                  </li>
                  <li className="flex items-start gap-[14px]">
                    <span className="mt-[2px] inline-flex h-[24px] w-[24px] flex-none items-center justify-center rounded-full border border-ink text-[12px] font-bold">
                      2
                    </span>
                    <span className="text-[14px] leading-[1.6] text-text">
                      Pick the recording. Meet saves it in your Drive, in the
                      folder &ldquo;Meet Recordings&rdquo;.
                    </span>
                  </li>
                  <li className="flex items-start gap-[14px]">
                    <span className="mt-[2px] inline-flex h-[24px] w-[24px] flex-none items-center justify-center rounded-full border border-line text-[12px] font-bold text-muted">
                      3
                    </span>
                    <span className="text-[14px] leading-[1.6] text-muted">
                      Confirm sharing. The file is set to &ldquo;anyone with the
                      link can view&rdquo;, and the link shows only to learners
                      in this cohort.
                    </span>
                  </li>
                </ol>
                <div className="flex flex-wrap gap-[12px] pt-[6px]">
                  <button
                    type="button"
                    disabled
                    className="h-[44px] cursor-not-allowed rounded-[10px] border-0 bg-ink px-[18px] text-[15px] leading-[normal] font-semibold text-surface opacity-60"
                  >
                    Pick from Google Drive
                  </button>
                  <button
                    type="button"
                    disabled
                    className="h-[44px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[18px] text-[15px] leading-[normal] font-semibold text-ink opacity-60"
                  >
                    Paste a link instead
                  </button>
                </div>
                <span className="text-[13px] leading-[1.55] text-subtle">
                  Used Zoom or Teams? Paste that recording&apos;s link.
                </span>
              </div>
            )}

            <p className="m-0 border-t border-divider pt-[20px] text-[13px] leading-[1.6] text-subtle">
              Learners watch from the class page. A missing recording sends you
              a reminder 2 hours after class, then once more at 24 hours.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
