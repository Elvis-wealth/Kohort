"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import { X } from "lucide-react";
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

export interface ClassEditorDrawerProps {
  mode: "create" | "edit";
  cohortId: string;
  cohortDefaultLink: string | null;
  classId: string | null;
  initial: ClassFormRawInput;
  onClose: () => void;
  onSaved: (savedClassId?: string) => void;
  onDeleted: () => void;
}

const LENGTH_OPTIONS = [
  { value: "60", label: "1 hour" },
  { value: "90", label: "1 hour 30 minutes" },
  { value: "120", label: "2 hours" },
  { value: "180", label: "3 hours" },
] as const;

function fieldInputClass(hasError: boolean): string {
  return `box-border h-[44px] w-full rounded-[10px] border bg-surface px-[14px] text-[15px] leading-[normal] text-text outline-none ${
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
    <section className="flex flex-col gap-[18px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
      <h2 className="m-0 text-[18px] leading-[normal] font-semibold">When</h2>
      <div className="flex flex-col gap-[6px]">
        <label
          htmlFor="class-title"
          className="text-[14px] leading-[normal] font-medium"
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
          <p role="alert" className="m-0 text-[13px] font-medium text-ink">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-[12px]">
        <div className="flex flex-col gap-[6px]">
          <label
            htmlFor="class-date"
            className="text-[14px] leading-[normal] font-medium"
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
            <p role="alert" className="m-0 text-[13px] font-medium text-ink">
              {errors.dateWat}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label
            htmlFor="class-time"
            className="text-[14px] leading-[normal] font-medium"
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
            <p role="alert" className="m-0 text-[13px] font-medium text-ink">
              {errors.timeWat}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-[6px]">
          <label
            htmlFor="class-length"
            className="text-[14px] leading-[normal] font-medium"
          >
            Length
          </label>
          <select
            id="class-length"
            name="durationMinutes"
            value={values.durationMinutes}
            onChange={(e) => onChange("durationMinutes", e.target.value)}
            className="box-border h-[44px] w-full rounded-[10px] border border-line bg-surface px-[12px] text-[15px] leading-[normal] text-text"
          >
            {LENGTH_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="m-0 text-[13px] leading-[normal] text-muted">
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
    <section className="flex flex-col gap-[14px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
      <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
        Class link
      </h2>
      <label
        className={`flex cursor-pointer items-start gap-[12px] rounded-[12px] p-[14px] ${
          isDefault ? "border-2 border-ink" : "border border-line"
        }`}
      >
        <input
          type="radio"
          name="linkMode"
          value="default"
          checked={isDefault}
          onChange={() => onChange("linkMode", "default")}
          className="mt-[2px] h-[18px] w-[18px] accent-ink"
        />
        <span className="flex flex-col gap-[2px]">
          <span className="text-[15px] leading-[normal] font-semibold">
            Use the cohort&apos;s default link
          </span>
          <span className="text-[13px] leading-[normal] text-muted">
            {cohortDefaultLink || "No default link set on this cohort yet"}
          </span>
        </span>
      </label>

      <label
        className={`flex cursor-pointer items-start gap-[12px] rounded-[12px] p-[14px] ${
          !isDefault ? "border-2 border-ink" : "border border-line"
        }`}
      >
        <input
          type="radio"
          name="linkMode"
          value="custom"
          checked={!isDefault}
          onChange={() => onChange("linkMode", "custom")}
          className="mt-[2px] h-[18px] w-[18px] accent-ink"
        />
        <span className="flex flex-1 flex-col gap-[2px]">
          <span className="text-[15px] leading-[normal] font-semibold">
            Use a different link for this class
          </span>
          <span className="text-[13px] leading-[normal] text-muted">
            Google Meet, Zoom or Teams only
          </span>
        </span>
      </label>

      {!isDefault ? (
        <div className="flex flex-col gap-[6px]">
          <label
            htmlFor="custom-class-link"
            className="text-[14px] leading-[normal] font-medium"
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
            <p role="alert" className="m-0 text-[13px] font-medium text-ink">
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

export function ClassEditorDrawer({
  mode,
  cohortId,
  cohortDefaultLink,
  classId,
  initial,
  onClose,
  onSaved,
  onDeleted,
}: Readonly<ClassEditorDrawerProps>) {
  const [values, setValues] = useState<ClassFormRawInput>(initial);
  const [state, setState] = useState<ClassActionState>({ status: "idle" });
  const [pending, startTransition] = useTransition();
  const [deleting, startDelete] = useTransition();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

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
      if (next.status === "saved") {
        onSaved(next.savedClassId);
      }
    });
  };

  const handleDelete = () => {
    if (!classId) return;
    startDelete(async () => {
      const res = await deleteClassSessionAction(cohortId, classId);
      if (res.ok) {
        onDeleted();
      } else {
        setState({ status: "error", message: res.message });
      }
    });
  };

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
        aria-labelledby="class-drawer-title"
        className="fixed top-0 right-0 bottom-0 z-50 box-border flex w-[min(560px,90vw)] flex-col border-l border-line-subtle bg-bg tracking-[-0.0075em] text-text"
      >
        <header className="box-border flex h-[64px] flex-none items-center justify-between gap-[12px] border-b border-line-subtle bg-surface pr-[12px] pl-[24px]">
          <div className="flex min-w-0 flex-col">
            <span className="text-[12px] leading-[normal] font-semibold tracking-[0.06em] text-subtle uppercase">
              Class
            </span>
            <h2
              id="class-drawer-title"
              className="m-0 truncate text-[18px] leading-[normal] font-semibold text-ink"
            >
              {mode === "create" ? "Add class" : "Edit class"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-[44px] w-[44px] flex-none cursor-pointer items-center justify-center border-0 bg-transparent text-ink"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto p-[24px]"
        >
          <div className="flex w-full flex-col gap-[8px] sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="box-border inline-flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface px-[16px] text-[15px] leading-[normal] font-semibold text-ink sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-[44px] w-full cursor-pointer items-center justify-center rounded-[10px] border-0 bg-ink px-[18px] text-[15px] leading-[normal] font-semibold text-surface disabled:opacity-60 sm:w-auto"
            >
              {pending ? "Saving..." : "Save class"}
            </button>
          </div>

          {state.message ? (
            <p
              role={state.status === "error" ? "alert" : "status"}
              className="m-0 rounded-[10px] border border-ink bg-surface px-[16px] py-[12px] text-[14px] text-ink"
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

          <section className="flex flex-col gap-[12px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
            <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
              Recording
            </h2>
            <p className="m-0 text-[14px] leading-[normal] text-muted">
              Record the class in Meet. After class, attach it from your Google
              Drive on the Schedule tab. We remind you 2 hours after the class
              ends.
            </p>
          </section>

          {mode === "edit" && classId ? (
            <section className="flex flex-wrap items-center justify-between gap-[12px] rounded-[16px] border border-line p-[24px]">
              <div className="flex flex-col gap-[4px]">
                <h2 className="m-0 text-[16px] leading-[normal] font-semibold">
                  Delete this class
                </h2>
                <span className="text-[14px] leading-[normal] text-muted">
                  Learners get an email. It stops counting towards attendance.
                </span>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="h-[40px] cursor-pointer rounded-[10px] border border-ink bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete class"}
              </button>
            </section>
          ) : null}
        </form>
      </div>
    </>
  );
}
