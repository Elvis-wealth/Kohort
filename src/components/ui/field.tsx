import type { InputHTMLAttributes, ReactNode } from "react";

interface FieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "className"
> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
}

export function Field({
  id,
  label,
  hint,
  error,
  className,
  ...rest
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-11 w-full rounded-[10px] bg-surface px-3.5 text-base text-ink placeholder:text-faint ${
          error ? "border-2 border-ink" : "border border-line"
        }`}
        {...rest}
      />
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-2 text-[13px] font-semibold text-ink"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
          >
            !
          </span>
          {error}
        </p>
      ) : hint ? (
        <span id={hintId} className="text-[13px] text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "className"
> {
  id: string;
  label: ReactNode;
  error?: string;
  className?: string;
}

export function Checkbox({
  id,
  label,
  error,
  className,
  ...rest
}: CheckboxProps) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <label
        htmlFor={id}
        className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2 text-sm leading-[1.45] text-ink"
      >
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-ink"
          {...rest}
        />
        <span>{label}</span>
      </label>
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="flex items-center gap-2 text-[13px] font-semibold text-ink"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
          >
            !
          </span>
          {error}
        </p>
      ) : null}
    </div>
  );
}
