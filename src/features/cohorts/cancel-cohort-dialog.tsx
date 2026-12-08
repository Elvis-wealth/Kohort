"use client";

import { Trash2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelCohortAction, deleteCohortDraftAction } from "./actions";
import {
  calculateCancellationRefund,
  type CancellationRefundBreakdown,
} from "./cancel-math";
import { formatNairaFromKobo } from "./format";

export type CohortDangerStatus =
  "DRAFT" | "OPEN" | "CLOSED" | "PAUSED" | "CANCELLED";

function useEscapeToClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);
}

function RefundSummaryBox({
  summary,
}: Readonly<{ summary: CancellationRefundBreakdown }>) {
  return (
    <div className="flex flex-col gap-2.5 rounded-[12px] bg-bg p-4 text-body">
      <div className="flex justify-between gap-3">
        <span>Refund per learner</span>
        <strong className="text-ink">
          {formatNairaFromKobo(summary.refundPerLearnerKobo)}
        </strong>
      </div>
      <div className="flex justify-between gap-3">
        <span>Learners</span>
        <strong className="text-ink">{summary.paidSeats}</strong>
      </div>
      <div className="flex justify-between gap-3 border-t border-line pt-2.5">
        <span>Total refunded</span>
        <strong className="text-ink">
          {formatNairaFromKobo(summary.totalRefundKobo)}
        </strong>
      </div>
      <div className="flex justify-between gap-3 text-secondary">
        <span>Kohorts returns its 6.5% fee share</span>
        <span>{formatNairaFromKobo(summary.kohortsFeeShareKobo)}</span>
      </div>
      <div className="flex justify-between gap-3 text-secondary">
        <span>Your share</span>
        <span>{formatNairaFromKobo(summary.tutorShareKobo)}</span>
      </div>
    </div>
  );
}

function getCancelSubtitle(summary: CancellationRefundBreakdown): string {
  if (summary.classesHeld === 0 || summary.classesScheduled === 0) {
    return "No classes have been held yet, so every learner gets a full refund.";
  }
  const noun = summary.classesNotHeld === 1 ? "class" : "classes";
  return `${summary.classesHeld} of ${summary.classesScheduled} classes have been held, so each learner gets back the share for the ${summary.classesNotHeld} ${noun} not held.`;
}

function CancelCohortDialog({
  title,
  summary,
  pending,
  error,
  onClose,
  onConfirm,
}: Readonly<{
  title: string;
  summary: CancellationRefundBreakdown;
  pending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}>) {
  const [confirmed, setConfirmed] = useState(false);
  useEscapeToClose(true, onClose);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-6"
      onClick={pending ? undefined : onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-cohort-title"
        className="flex w-full max-w-[560px] flex-col gap-4.5 rounded-[20px] bg-surface p-7 text-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-1.5">
          <h2
            id="cancel-cohort-title"
            className="text-[24px] leading-[1.2] tracking-[-0.01em] font-bold text-ink"
          >
            Cancel {title}?
          </h2>
          <p className="text-body leading-relaxed text-secondary">
            {getCancelSubtitle(summary)}
          </p>
        </div>

        <RefundSummaryBox summary={summary} />

        <p className="text-body-sm leading-relaxed text-secondary">
          Kohorts holds none of your money, so your share comes out of your next
          payments. Anything left after 30 days is sent to you as an invoice.
        </p>
        <p className="text-body-sm leading-relaxed text-secondary">
          Within 24 hours every learner gets an email with their refund amount,
          refunds start through Flutterwave, and the cohort page shows
          &ldquo;Cohort cancelled&rdquo;.
        </p>

        <label className="flex items-start gap-2.5 text-body-sm leading-snug text-ink">
          <input
            type="checkbox"
            checked={confirmed}
            disabled={pending}
            onChange={(e) => setConfirmed(e.target.checked)}
            className="mt-0.5 h-[18px] w-[18px] accent-ink"
          />
          I understand this cannot be undone
        </label>

        {error ? (
          <p role="alert" className="text-label font-medium text-ink">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={pending}
            onClick={onClose}
          >
            Keep cohort
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!confirmed || pending}
            onClick={onConfirm}
          >
            {pending ? "Cancelling..." : "Cancel and refund"}
          </Button>
        </div>
      </section>
    </div>
  );
}

function DeleteDraftDialog({
  title,
  pending,
  error,
  onClose,
  onConfirm,
}: Readonly<{
  title: string;
  pending: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}>) {
  useEscapeToClose(true, onClose);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-6"
      onClick={pending ? undefined : onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-draft-title"
        className="flex w-full max-w-[480px] flex-col gap-4 rounded-[20px] bg-surface p-7 text-text"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-1.5">
          <h2
            id="delete-draft-title"
            className="text-[24px] leading-[1.2] tracking-[-0.01em] font-bold text-ink"
          >
            Delete {title}?
          </h2>
          <p className="text-body leading-relaxed text-secondary">
            This draft has no enrolled learners. Deleting it removes the cohort
            details and any draft classes permanently.
          </p>
        </div>
        {error ? (
          <p role="alert" className="text-label font-medium text-ink">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={pending}
            onClick={onClose}
          >
            Keep draft
          </Button>
          <Button
            type="button"
            variant="danger"
            size="md"
            disabled={pending}
            onClick={onConfirm}
          >
            {pending ? "Deleting..." : "Delete draft"}
          </Button>
        </div>
      </section>
    </div>
  );
}

export function CohortDangerZone({
  cohortId,
  title,
  status,
  priceKobo,
  paidSeats,
  classesHeld,
  classesScheduled,
}: Readonly<{
  cohortId: string;
  title: string;
  status: CohortDangerStatus;
  priceKobo: number;
  paidSeats: number;
  classesHeld: number;
  classesScheduled: number;
}>) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (status === "CANCELLED") return null;
  const isDraft = status === "DRAFT";
  const summary = calculateCancellationRefund({
    priceKobo,
    paidSeats,
    classesHeld,
    classesScheduled,
  });

  const handleConfirm = () => {
    setError(null);
    startTransition(async () => {
      const result = isDraft
        ? await deleteCohortDraftAction(cohortId)
        : await cancelCohortAction(cohortId, true);
      if (result && !result.ok) {
        setError(result.message ?? "Action failed. Please try again.");
      }
    });
  };

  return (
    <>
      <section
        aria-labelledby="cohort-danger-heading"
        className="flex flex-col gap-4 rounded-[16px] border border-line-subtle bg-surface p-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2
            id="cohort-danger-heading"
            className="text-title font-semibold text-ink"
          >
            {isDraft ? "Delete draft" : "Cancel cohort"}
          </h2>
          <p className="text-body-sm text-muted">
            {isDraft
              ? "Permanently remove this unpublished draft cohort."
              : "Stop this cohort, show Cohort cancelled on its page, and calculate learner refunds under F44."}
          </p>
        </div>
        {isDraft ? (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setDialogOpen(true);
            }}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] text-body-sm font-semibold text-ink transition-all duration-150 hover:bg-ink hover:text-surface active:scale-95 sm:w-auto sm:px-[18px]"
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete draft
          </button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full sm:w-auto"
            onClick={() => {
              setError(null);
              setDialogOpen(true);
            }}
          >
            Cancel cohort
          </Button>
        )}
      </section>

      {dialogOpen && isDraft ? (
        <DeleteDraftDialog
          title={title || "this draft"}
          pending={pending}
          error={error}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleConfirm}
        />
      ) : null}

      {dialogOpen && !isDraft ? (
        <CancelCohortDialog
          title={title || "this cohort"}
          summary={summary}
          pending={pending}
          error={error}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleConfirm}
        />
      ) : null}
    </>
  );
}
