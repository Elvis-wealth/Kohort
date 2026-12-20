"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  publishCohortAction,
  saveCohortDraftAction,
  setCohortEnrolmentStatusAction,
  type CohortDraftActionState,
} from "./actions";
import {
  CohortDangerZone,
  type CohortDangerStatus,
} from "./cancel-cohort-dialog";
import {
  CohortLinksFields,
  CohortPricingGrid,
  CohortScheduleBox,
  CoverImageField,
  FieldError,
  WritingHelperAside,
  inputClass,
  textareaClass,
  type CohortEditorValues,
  type FieldChangeHandler,
} from "./cohort-editor-fields";
import {
  parseNaira,
  validateCohortFormValues,
  type CohortFieldErrors,
  type CohortFormRawInput,
} from "./schemas";

const INITIAL_STATE: CohortDraftActionState = { status: "idle" };

function CohortTextFields({
  values,
  errors,
  onChange,
}: Readonly<{
  values: CohortEditorValues;
  errors?: CohortFieldErrors;
  onChange: FieldChangeHandler;
}>) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="cohort-title"
          className="text-body-sm font-medium text-ink"
        >
          Title
        </label>
        <input
          id="cohort-title"
          name="title"
          value={values.title}
          onChange={(e) => onChange("title", e.target.value)}
          aria-invalid={Boolean(errors?.title)}
          aria-describedby={errors?.title ? "err-title" : undefined}
          className={inputClass(Boolean(errors?.title))}
        />
        <FieldError id="err-title" message={errors?.title} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="cohort-description"
          className="text-body-sm font-medium text-ink"
        >
          Description
        </label>
        <textarea
          id="cohort-description"
          name="description"
          rows={5}
          value={values.description}
          onChange={(e) => onChange("description", e.target.value)}
          aria-invalid={Boolean(errors?.description)}
          aria-describedby={errors?.description ? "err-desc" : undefined}
          className={textareaClass(Boolean(errors?.description))}
        />
        <FieldError id="err-desc" message={errors?.description} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="cohort-outline"
          className="text-body-sm font-medium text-ink"
        >
          Curriculum outline
        </label>
        <textarea
          id="cohort-outline"
          name="curriculumOutline"
          rows={4}
          value={values.curriculumOutline}
          onChange={(e) => onChange("curriculumOutline", e.target.value)}
          aria-invalid={Boolean(errors?.curriculumOutline)}
          aria-describedby={
            errors?.curriculumOutline ? "err-outline" : undefined
          }
          className={textareaClass(Boolean(errors?.curriculumOutline))}
        />
        <FieldError id="err-outline" message={errors?.curriculumOutline} />
      </div>
    </>
  );
}

const STATUS_BADGE: Record<
  CohortDangerStatus,
  { label: string; variant: "dashed" | "solid" | "grey" | "outline" }
> = {
  DRAFT: { label: "Draft", variant: "dashed" },
  OPEN: { label: "Enrolment open", variant: "solid" },
  CLOSED: { label: "Enrolment closed", variant: "grey" },
  PAUSED: { label: "Paused", variant: "dashed" },
  CANCELLED: { label: "Cancelled", variant: "outline" },
};

function CohortEditorTopBar({
  mode,
  status,
  publicUrl,
  crumbTitle,
  pending,
  publishing,
  togglingEnrolment,
  onPublish,
  onToggleEnrolment,
}: Readonly<{
  mode: "create" | "edit";
  status: CohortDangerStatus;
  publicUrl: string | null;
  crumbTitle: string;
  pending: boolean;
  publishing: boolean;
  togglingEnrolment: boolean;
  onPublish: () => void;
  onToggleEnrolment: () => void;
}>) {
  const badge = STATUS_BADGE[status];
  const busy = pending || publishing || togglingEnrolment;

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="flex gap-2 text-body-sm text-muted"
      >
        <Link
          href="/dashboard/cohorts"
          className="flex items-center gap-0.5 text-muted hover:text-ink"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          Cohorts
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-ink">{crumbTitle}</span>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[32px] leading-[1.2] tracking-[-0.01em] font-bold text-ink">
            {mode === "create" ? "Create cohort" : "Edit cohort"}
          </h1>
          <Badge variant={badge.variant}>{badge.label}</Badge>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            type="submit"
            variant="secondary"
            size="md"
            disabled={busy}
            className="w-full sm:w-auto"
          >
            {pending
              ? "Saving..."
              : status === "DRAFT"
                ? "Save draft"
                : "Save changes"}
          </Button>
          {status === "DRAFT" ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={mode === "create" || busy}
              onClick={onPublish}
              className="w-full sm:w-auto"
            >
              {publishing ? "Publishing..." : "Publish"}
            </Button>
          ) : null}
          {publicUrl && status !== "DRAFT" ? (
            <Button
              href={publicUrl}
              variant="secondary"
              size="md"
              className="w-full sm:w-auto"
            >
              View Kohort Page
            </Button>
          ) : null}
          {status === "OPEN" || status === "CLOSED" ? (
            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={busy}
              onClick={onToggleEnrolment}
              className="w-full sm:w-auto"
            >
              {togglingEnrolment
                ? "Updating..."
                : status === "OPEN"
                  ? "Close enrolment"
                  : "Reopen enrolment"}
            </Button>
          ) : null}
        </div>
      </div>
    </>
  );
}

function buildFormData(values: CohortEditorValues): FormData {
  const fd = new FormData();
  if (values.id) fd.set("cohortId", values.id);
  fd.set("title", values.title);
  fd.set("description", values.description);
  fd.set("curriculumOutline", values.curriculumOutline);
  fd.set("priceNaira", values.priceNaira);
  fd.set("capacity", values.capacity);
  fd.set("startsAt", values.startsAt);
  fd.set("endsAt", values.endsAt);
  fd.set("defaultClassLink", values.defaultClassLink);
  fd.set("communityLink", values.communityLink);
  fd.set("coverImageKey", values.coverImageKey);
  return fd;
}

export function CohortEditor({
  mode,
  initial,
}: Readonly<{ mode: "create" | "edit"; initial: CohortEditorValues }>) {
  const router = useRouter();
  const [values, setValues] = useState<CohortEditorValues>(initial);
  const [status, setStatus] = useState<CohortDangerStatus>(
    initial.status ?? "DRAFT"
  );
  const [publicUrl, setPublicUrl] = useState<string | null>(
    initial.publicUrl ?? null
  );
  const [state, setState] = useState<CohortDraftActionState>(INITIAL_STATE);
  const [pending, startTransition] = useTransition();
  const [publishing, startPublish] = useTransition();
  const [togglingEnrolment, startToggle] = useTransition();

  const handleFieldChange: FieldChangeHandler = <
    K extends keyof CohortFormRawInput,
  >(
    key: K,
    value: string
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (state.fieldErrors?.[key]) {
      setState((prev) => ({
        ...prev,
        fieldErrors: { ...prev.fieldErrors, [key]: undefined },
      }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const check = validateCohortFormValues(values);
    if (!check.ok) {
      setState({
        status: "error",
        message: "Please fix the highlighted fields before saving.",
        fieldErrors: check.fieldErrors,
      });
      return;
    }
    startTransition(async () => {
      const next = await saveCohortDraftAction(state, buildFormData(values));
      setState(next);
    });
  };

  const handlePublish = () => {
    if (!values.id) return;
    const check = validateCohortFormValues(values);
    if (!check.ok) {
      setState({
        status: "error",
        message: "Please fix the highlighted fields before publishing.",
        fieldErrors: check.fieldErrors,
      });
      return;
    }
    startPublish(async () => {
      const res = await publishCohortAction(values.id!, buildFormData(values));
      if (!res.ok) {
        setState({
          status: "error",
          message: res.message,
          fieldErrors: res.fieldErrors,
        });
        return;
      }
      setStatus("OPEN");
      if (res.publicUrl) setPublicUrl(res.publicUrl);
      setState({ status: "saved", message: res.message });
      router.refresh();
    });
  };

  const handleToggleEnrolment = () => {
    if (!values.id || (status !== "OPEN" && status !== "CLOSED")) return;
    const nextStatus = status === "OPEN" ? "CLOSED" : "OPEN";
    startToggle(async () => {
      const res = await setCohortEnrolmentStatusAction(values.id!, nextStatus);
      if (!res.ok) {
        setState({ status: "error", message: res.message });
        return;
      }
      setStatus(nextStatus);
      setState({ status: "saved", message: res.message });
      router.refresh();
    });
  };

  const crumbTitle = values.title.trim() || "New cohort";
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-w-0 flex-1 flex-col gap-5 px-[clamp(16px,3vw,40px)] pt-6 pb-12"
    >
      <CohortEditorTopBar
        mode={mode}
        status={status}
        publicUrl={publicUrl}
        crumbTitle={crumbTitle}
        pending={pending}
        publishing={publishing}
        togglingEnrolment={togglingEnrolment}
        onPublish={handlePublish}
        onToggleEnrolment={handleToggleEnrolment}
      />

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className="rounded-[10px] border border-ink bg-surface px-4 py-3 text-body-sm text-ink"
        >
          {state.message}
          {publicUrl && status !== "DRAFT" ? (
            <>
              {" "}
              <Link href={publicUrl} className="font-semibold underline">
                Open {publicUrl}
              </Link>
            </>
          ) : null}
        </p>
      ) : mode === "create" ? (
        <p className="rounded-[12px] bg-surface-alt p-4 text-label text-muted">
          Save a draft first, then tap <strong>Publish</strong> to make the
          public Kohort Page live.
        </p>
      ) : null}

      <div className="flex flex-wrap items-start gap-4">
        <section className="flex min-w-0 flex-[3_1_480px] flex-col gap-4.5 rounded-[16px] border border-line-subtle bg-surface p-6">
          <h2 className="text-title font-semibold text-ink">Cohort details</h2>
          <CoverImageField
            value={values.coverImageKey}
            onChange={(url) => handleFieldChange("coverImageKey", url)}
          />
          <CohortTextFields
            values={values}
            errors={state.fieldErrors}
            onChange={handleFieldChange}
          />
          <CohortPricingGrid
            values={values}
            errors={state.fieldErrors}
            onChange={handleFieldChange}
          />
          <CohortScheduleBox
            cohortId={values.id}
            classesCount={values.classesCount}
          />
          <CohortLinksFields
            values={values}
            errors={state.fieldErrors}
            onChange={handleFieldChange}
          />
        </section>
        <WritingHelperAside />
      </div>

      {mode === "edit" && values.id ? (
        <CohortDangerZone
          cohortId={values.id}
          title={values.title.trim() || "this cohort"}
          status={status}
          price={parseNaira(values.priceNaira) || 0}
          paidSeats={values.paidSeatsCount ?? 0}
          classesHeld={values.classesHeld ?? 0}
          classesScheduled={values.classesCount}
        />
      ) : null}
    </form>
  );
}
