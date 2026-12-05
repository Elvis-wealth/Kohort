"use client";

import type { FocusEvent, InputHTMLAttributes, Ref } from "react";
import styles from "./primitives.module.css";

interface TextInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className"
> {
  id: string;
  label: string;
  error?: string;
  inputRef?: Ref<HTMLInputElement>;
}

export function TextInput({
  id,
  label,
  type = "text",
  error,
  inputRef,
  onBlur,
  onChange,
  "aria-describedby": describedByProp,
  ...rest
}: TextInputProps) {
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [describedByProp, errorId].filter(Boolean).join(" ") || undefined;

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const trimmed = event.target.value.trim();
    if (trimmed !== event.target.value) {
      event.target.value = trimmed;
      onChange?.({
        ...event,
        target: event.target,
        currentTarget: event.currentTarget,
      });
    }
    onBlur?.(event);
  };

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        ref={inputRef}
        id={id}
        type={type}
        className={styles.input}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        onChange={onChange}
        onBlur={handleBlur}
        {...rest}
      />
      {error ? (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
