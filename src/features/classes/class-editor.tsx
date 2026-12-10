"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  deleteClassSessionAction,
  saveClassSessionAction,
  type ClassActionState,
} from "./actions";
import {
  validateClassFormValues,
  type ClassFieldErrors,
  type ClassFormRawInput,
} from "./links";

export interface ClassEditorProps {
  mode: "create" | "edit";
  cohortId: string;
  cohortTitle: string;
  cohortDefaultLink: string | null;
  classId: string | null;
  initial: ClassFormRawInput;
}

const LENGTH_OPTIONS = [
  { value: "60", label: "1 hour" },
  { value: "90", label: "1 hour 30 minutes" },
  { value: "120", label: "2 hours" },
  { value: "180", label: "3 hours" },
] as const;

function fieldInputClass(hasError: boolean): string {
  return `h-11 w-full rounded-[10px] border bg-surface px-3.5 text-body text-ink outline-none focus:ring-2 focus:ring-ink/20 ${
    hasError ? "border-2 border-ink" : "border-line"
  }`;
}

function WhenSection({
  values,
  errors,
  onChange,
}: Readonly<{
  values: ClassFormRawInput;
  errors?: ClassFieldErrors;
  onChange: <K extends keyof ClassFormRawInput>(
    key: K,
    value: ClassFormRawInput[K]
  ) => void;
}>) {
  return (
    <section className="flex flex-col gap-4.5 rounded-[16px] border border-line-subtle bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">When</h2>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="class-title"
          className="text-body-sm font-medium text-ink"
        >
          Class title
        </label>
        <input
          id="class-title"
          name="title"
          value={values.title}
          onChange={(e) => onChange("title", e.target.value)}
          aria-invalid={Boolean(errors?.title)}
          className={fieldInputClass(Boolean(errors?.title))}
        />
        {errors?.title ? (
          <p role="alert" className="text-label font-medium text-ink">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-date"
            className="text-body-sm font-medium text-ink"
          >
            Date
          </label>
          <input
            id="class-date"
            name="dateWat"
            type="date"
            value={values.dateWat}
            onChange={(e) => onChange("dateWat", e.target.value)}
            aria-invalid={Boolean(errors?.dateWat)}
            className={fieldInputClass(Boolean(errors?.dateWat))}
          />
          {errors?.dateWat ? (
            <p role="alert" className="text-label font-medium text-ink">
              {errors.dateWat}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-time"
            className="text-body-sm font-medium text-ink"
          >
            Starts (WAT)
          </label>
          <input
            id="class-time"
            name="timeWat"
            type="time"
            value={values.timeWat}
            onChange={(e) => onChange("timeWat", e.target.value)}
            aria-invalid={Boolean(errors?.timeWat)}
            className={fieldInputClass(Boolean(errors?.timeWat))}
          />
          {errors?.timeWat ? (
            <p role="alert" className="text-label font-medium text-ink">
              {errors.timeWat}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="class-length"
            className="text-body-sm font-medium text-ink"
          >
            Length
          </label>
          <select
            id="class-length"
            name="durationMinutes"
            value={values.durationMinutes}
            onChange={(e) => onChange("durationMinutes", e.target.value)}
            className={fieldInputClass(false)}
          >
            {LENGTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-label text-muted">
        Changing the date or time emails every learner the new time. Learners
        can join from 15 minutes before the start.
      </p>
    </section>
  );
}

function ClassLinkSection({
  values,
  cohortDefaultLink,
  error,
  onChange,
}: Readonly<{
  values: ClassFormRawInput;
  cohortDefaultLink: string | null;
  error?: string;
  onChange: <K extends keyof ClassFormRawInput>(
    key: K,
    value: ClassFormRawInput[K]
  ) => void;
}>) {
  const isDefault = values.linkMode === "default";
  return (
    <section className="flex flex-col gap-3.5 rounded-[16px] border border-line-subtle bg-surface p-6">
      <h2 className="text-title font-semibold text-ink">Class link</h2>
      <label
        className={`flex cursor-pointer items-start gap-3 rounded-[12px] p-3.5 ${
          isDefault ? "border-2 border-ink" : "border border-line"
        }`}
      >
        <input
          type="radio"
          name="linkMode"
          value="default"
          checked={isDefault}
          onChange={() => onChange("linkMode", "default")}
          className="mt-0.5 h-[18px] w-[18px] accent-ink"
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-body font-semibold text-ink">
            Use the cohort&apos;s default link
          </span>
          <span className="text-label text-muted">
            {cohortDefaultLink || "No default link set on this cohort yet"}
          </span>
        </span>
      </label>

      <label
        className={`flex cursor-pointer items-start gap-3 rounded-[12px] p-3.5 ${
          !isDefault ? "border-2 border-ink" : "border border-line"
        }`}
      >
        <input
          type="radio"
          name="linkMode"
          value="custom"
          checked={!isDefault}
          onChange={() => onChange("linkMode", "custom")}
          className="mt-0.5 h-[18px] w-[18px] accent-ink"
        />
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-body font-semibold text-ink">
            Use a different link for this class
          </span>
          <span className="text-label text-muted">
            Google Meet, Zoom or Teams only
          </span>
        </span>
      </label>

      {!isDefault ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="custom-class-link"
            className="text-body-sm font-medium text-ink"
          >
            Meeting link
          </label>
          <input
            id="custom-class-link"
            name="customLink"
            value={values.customLink}
            placeholder="https://meet.google.com/... or https://zoom.us/j/..."
            onChange={(e) => onChange("customLink", e.target.value)}
            aria-invalid={Boolean(error)}
            className={fieldInputClass(Boolean(error))}
          />
          {error ? (
            <p role="alert" className="text-label font-medium text-ink">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function buildClassFormData(values: ClassFormRawInput): FormData {
  const fd = new FormData();
  fd.set("title", values.title);
  fd.set("dateWat", values.dateWat);
  fd.set("timeWat", values.timeWat);
  fd.set("durationMinutes", values.durationMinutes);
  fd.set("linkMode", values.linkMode);
  fd.set("customLink", values.customLink);
  return fd;
}

export function ClassEditor({
  mode,
  cohortId,
  cohortTitle,
  cohortDefaultLink,
  classId,
  initial,
}: Readonly<ClassEditorProps>) {
  const [values, setValues] = useState<ClassFormRawInput>(initial);
  const [state, setState] = useState<ClassActionState>({ status: "idle" });
  const [pending, startTransition] = useTransition();
  const [deleting, startDelete] = useTransition();

  const onChange = <K extends keyof ClassFormRawInput>(
    key: K,
    value: ClassFormRawInput[K]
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
    const check = validateClassFormValues(values, cohortDefaultLink);
    if (!check.ok) {
      setState({
        status: "error",
        message: "Please fix the highlighted fields before saving.",
        fieldErrors: check.fieldErrors,
      });
      return;
    }
    startTransition(async () => {
      const next = await saveClassSessionAction(
        cohortId,
        classId,
        buildClassFormData(values)
      );
      setState(next);
    });
  };

  const handleDelete = () => {
    if (!classId) return;
    startDelete(async () => {
      const res = await deleteClassSessionAction(cohortId, classId);
      if (res && !res.ok) {
        setState({ status: "error", message: res.message });
      }
    });
  };

  const backHref = `/dashboard/cohorts/${cohortId}/edit`;
  const crumbLabel = values.title.trim() || "New class";
  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full max-w-[920px] flex-col gap-5 px-[clamp(16px,3vw,40px)] pt-6 pb-12"
    >
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-2 text-body-sm text-muted"
      >
        <Link href="/dashboard/cohorts" className="text-muted hover:text-ink">
          Cohorts
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={backHref} className="text-muted hover:text-ink">
          {cohortTitle}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-ink">{crumbLabel}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[32px] leading-[1.2] tracking-[-0.01em] font-bold text-ink">
          {mode === "create" ? "Add class" : "Edit class"}
        </h1>
        <div className="flex gap-2">
          <Button href={backHref} variant="secondary" size="md">
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" disabled={pending}>
            {pending ? "Saving..." : "Save class"}
          </Button>
        </div>
      </div>

      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className="rounded-[10px] border border-ink bg-surface px-4 py-3 text-body-sm text-ink"
        >
          {state.message}
        </p>
      ) : null}

      <WhenSection
        values={values}
        errors={state.fieldErrors}
        onChange={onChange}
      />
      <ClassLinkSection
        values={values}
        cohortDefaultLink={cohortDefaultLink}
        error={state.fieldErrors?.customLink}
        onChange={onChange}
      />

      <section className="flex flex-col gap-3 rounded-[16px] border border-line-subtle bg-surface p-6">
        <h2 className="text-title font-semibold text-ink">Recording</h2>
        <p className="text-body-sm text-muted">
          Record the class in Meet. After class, attach it from your Google
          Drive on the Schedule tab. We remind you 2 hours after the class ends.
        </p>
      </section>

      {mode === "edit" && classId ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-line bg-surface p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-body-lg font-semibold text-ink">
              Delete this class
            </h2>
            <span className="text-body-sm text-muted">
              Learners get an email. It stops counting towards attendance.
            </span>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={deleting}
            onClick={handleDelete}
            className="min-h-11 border-ink"
          >
            {deleting ? "Deleting..." : "Delete class"}
          </Button>
        </section>
      ) : null}
    </form>
  );
}
