"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { saveCohortDraftAction, type CohortDraftActionState } from "./actions";
import { CohortDangerZone } from "./cancel-cohort-dialog";
import {
  CohortLinksFields,
  CohortPricingGrid,
  CohortScheduleBox,
  FieldError,
  WritingHelperAside,
  inputClass,
  textareaClass,
  type CohortEditorValues,
  type FieldChangeHandler,
} from "./cohort-editor-fields";
import {
  parseNairaToKobo,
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

function CohortEditorTopBar({
  mode,
  crumbTitle,
  pending,
}: Readonly<{
  mode: "create" | "edit";
  crumbTitle: string;
  pending: boolean;
}>) {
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
          <Badge variant="dashed">Draft</Badge>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            type="submit"
            variant="secondary"
            size="md"
            disabled={pending}
            className="w-full sm:w-auto"
          >
            {pending ? "Saving..." : "Save draft"}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled
            className="w-full sm:w-auto"
          >
            Publish
          </Button>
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
  return fd;
}

export function CohortEditor({
  mode,
  initial,
}: Readonly<{ mode: "create" | "edit"; initial: CohortEditorValues }>) {
  const [values, setValues] = useState<CohortEditorValues>(initial);
  const [state, setState] = useState<CohortDraftActionState>(INITIAL_STATE);
  const [pending, startTransition] = useTransition();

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

  const crumbTitle = values.title.trim() || "New cohort";
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex min-w-0 flex-1 flex-col gap-5 px-[clamp(16px,3vw,40px)] pt-6 pb-12"
    >
      <CohortEditorTopBar
        mode={mode}
        crumbTitle={crumbTitle}
        pending={pending}
      />

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className="rounded-[10px] border border-ink bg-surface px-4 py-3 text-body-sm text-ink"
        >
          {state.message}
        </p>
      ) : (
        <p className="rounded-[12px] bg-surface-alt p-4 text-label text-muted">
          Publish turns on when required fields are saved and{" "}
          <strong>a class schedule is added</strong>.
        </p>
      )}

      <div className="flex flex-wrap items-start gap-4">
        <section className="flex min-w-0 flex-[3_1_480px] flex-col gap-4.5 rounded-[16px] border border-line-subtle bg-surface p-6">
          <h2 className="text-title font-semibold text-ink">Cohort details</h2>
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
          status={values.status ?? "DRAFT"}
          priceKobo={parseNairaToKobo(values.priceNaira) || 0}
          paidSeats={values.paidSeatsCount ?? 0}
          classesHeld={values.classesHeld ?? 0}
          classesScheduled={values.classesCount}
        />
      ) : null}
    </form>
  );
}
