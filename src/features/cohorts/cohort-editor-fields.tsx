"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadCoverImageAction } from "./actions";
import type { CohortDangerStatus } from "./cancel-cohort-dialog";
import type { CohortFieldErrors, CohortFormRawInput } from "./schemas";

export interface CohortEditorValues extends CohortFormRawInput {
  id?: string;
  status?: CohortDangerStatus;
  publicUrl?: string | null;
  paidSeatsCount?: number;
  classesHeld?: number;
  classesCount: number;
}

export type FieldChangeHandler = <K extends keyof CohortFormRawInput>(
  key: K,
  value: string
) => void;

export function FieldError({
  id,
  message,
}: Readonly<{ id: string; message?: string }>) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-center gap-1.5 text-label font-medium text-ink"
    >
      <TriangleAlert size={14} className="shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function inputClass(hasError: boolean): string {
  return `h-11 w-full rounded-[10px] border bg-surface px-3.5 text-body text-ink outline-none focus:ring-2 focus:ring-ink/20 ${
    hasError ? "border-2 border-ink" : "border-line"
  }`;
}

export function textareaClass(hasError: boolean): string {
  return `w-full rounded-[10px] border bg-surface px-3.5 py-3 text-body leading-relaxed text-ink outline-none focus:ring-2 focus:ring-ink/20 resize-y ${
    hasError ? "border-2 border-ink" : "border-line"
  }`;
}

function InputField({
  id,
  name,
  label,
  value,
  onChange,
  error,
  type = "text",
  inputMode,
  placeholder,
  hint,
}: Readonly<{
  id: string;
  name: keyof CohortFormRawInput;
  label: string;
  value: string;
  onChange: FieldChangeHandler;
  error?: string;
  type?: string;
  inputMode?: "numeric" | "text";
  placeholder?: string;
  hint?: string;
}>) {
  const errId = `err-${id}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-body-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errId : undefined}
        className={inputClass(Boolean(error))}
      />
      {hint ? <span className="text-label text-muted">{hint}</span> : null}
      <FieldError id={errId} message={error} />
    </div>
  );
}

export function CohortPricingGrid({
  values,
  errors,
  onChange,
}: Readonly<{
  values: CohortEditorValues;
  errors?: CohortFieldErrors;
  onChange: FieldChangeHandler;
}>) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <InputField
        id="cohort-price"
        name="priceNaira"
        label="Price (₦)"
        inputMode="numeric"
        value={values.priceNaira}
        onChange={onChange}
        error={errors?.priceNaira}
      />
      <InputField
        id="cohort-capacity"
        name="capacity"
        label="Capacity"
        inputMode="numeric"
        value={values.capacity}
        onChange={onChange}
        error={errors?.capacity}
      />
      <InputField
        id="cohort-starts"
        name="startsAt"
        label="Starts"
        type="date"
        value={values.startsAt}
        onChange={onChange}
        error={errors?.startsAt}
      />
      <InputField
        id="cohort-ends"
        name="endsAt"
        label="Ends"
        type="date"
        value={values.endsAt}
        onChange={onChange}
        error={errors?.endsAt}
      />
    </div>
  );
}

export function CohortScheduleBox({
  cohortId,
  classesCount,
}: Readonly<{ cohortId?: string; classesCount: number }>) {
  return (
    <div className="flex flex-col gap-2.5 rounded-[12px] border border-dashed border-ink p-4">
      <span className="text-body-sm font-semibold text-ink">
        Class schedule
      </span>
      <span className="text-body-sm text-muted">
        {classesCount > 0
          ? `${classesCount} ${classesCount === 1 ? "class" : "classes"} scheduled.`
          : "No classes yet. Add your weekly class days, time and length."}
      </span>
      <Button
        href={
          cohortId ? `/dashboard/cohorts/${cohortId}` : "/dashboard/classes"
        }
        variant="primary"
        size="sm"
        className="self-start"
      >
        Add class
      </Button>
    </div>
  );
}

export function CohortLinksFields({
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
      <InputField
        id="cohort-class-link"
        name="defaultClassLink"
        label="Default class link"
        value={values.defaultClassLink}
        onChange={onChange}
        placeholder="https://meet.google.com/..."
        hint="Google Meet, Zoom or Teams. You can change it for any single class."
        error={errors?.defaultClassLink}
      />
      <InputField
        id="cohort-community-link"
        name="communityLink"
        label="Community link"
        value={values.communityLink}
        onChange={onChange}
        placeholder="https://chat.whatsapp.com/... or https://discord.gg/..."
        hint="Only learners who have paid can see it."
        error={errors?.communityLink}
      />
    </>
  );
}

export function WritingHelperAside() {
  return (
    <aside
      aria-labelledby="writing-helper-heading"
      className="flex min-w-0 flex-[2_1_340px] flex-col gap-3.5 rounded-[16px] border border-line-subtle bg-surface p-6"
    >
      <h2
        id="writing-helper-heading"
        className="text-title font-semibold text-ink"
      >
        Writing helper
      </h2>
      <p className="text-body-sm text-muted">
        Give it your notes. It drafts your page. You edit and approve every
        word.
      </p>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="ai-notes" className="text-body-sm font-medium text-ink">
          Your notes
        </label>
        <span className="text-label text-secondary">
          Do not paste learner details here.
        </span>
        <textarea
          id="ai-notes"
          rows={4}
          placeholder="Weeks, target learners, live class days, and portfolio outcome..."
          className="w-full resize-y rounded-[10px] border border-line bg-surface px-3.5 py-3 text-body-sm leading-relaxed text-ink outline-none focus:ring-2 focus:ring-ink/20"
        />
      </div>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled
        className="self-start"
      >
        Draft with AI (coming soon)
      </Button>
    </aside>
  );
}

export function CoverImageField({
  value,
  onChange,
}: Readonly<{
  value: string;
  onChange: (url: string) => void;
}>) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(undefined);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const result = await uploadCoverImageAction(formData);
      if (result.ok) {
        onChange(result.url);
      } else {
        setError(result.message);
      }
    } catch {
      setError("Could not upload the image. Try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor="cohort-cover"
        className="text-body-sm font-medium text-ink"
      >
        Cover image
      </label>
      <input
        ref={inputRef}
        id="cohort-cover"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        className="hidden"
        aria-label="Upload cover image"
      />
      <div className="flex h-[180px] w-full items-center justify-center overflow-hidden rounded-[12px] border border-line bg-bg">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element -- cover is a dynamic Vercel Blob URL
          <img
            src={value}
            alt="Cover preview"
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-label text-muted">No cover image yet</span>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? "Uploading..." : value ? "Change image" : "Upload image"}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={uploading}
            onClick={() => onChange("")}
          >
            Remove
          </Button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-label font-medium text-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}
