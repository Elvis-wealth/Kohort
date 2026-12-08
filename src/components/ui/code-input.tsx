"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

const CODE_LENGTH = 6;

export function sanitizeCodeDigits(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, CODE_LENGTH);
}

export function applyDigitAtIndex(
  current: string,
  index: number,
  digit: string
): string {
  const chars = Array.from({ length: CODE_LENGTH }, (_, i) => current[i] ?? "");
  chars[index] = sanitizeCodeDigits(digit).slice(-1);
  return chars.join("");
}

function handleBoxKeyDown(
  index: number,
  digit: string,
  event: KeyboardEvent<HTMLInputElement>,
  focusBox: (idx: number) => void
) {
  if (event.key === "Backspace" && !digit && index > 0) focusBox(index - 1);
  else if (event.key === "ArrowLeft" && index > 0) focusBox(index - 1);
  else if (event.key === "ArrowRight" && index < CODE_LENGTH - 1) {
    focusBox(index + 1);
  }
}

function CodeError({ message }: Readonly<{ message: string }>) {
  return (
    <p
      role="alert"
      className="flex items-center gap-2 text-[13px] font-semibold text-ink"
    >
      <span
        aria-hidden="true"
        className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-surface"
      >
        !
      </span>
      {message}
    </p>
  );
}

interface CodeInputProps {
  id?: string;
  value: string;
  onChange: (nextValue: string) => void;
  disabled?: boolean;
  error?: string;
  label?: string;
}

export function CodeInput({
  id = "otp-code",
  value,
  onChange,
  disabled = false,
  error,
  label = "6-digit code",
}: Readonly<CodeInputProps>) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: CODE_LENGTH }, (_, i) => value[i] ?? "");
  const focusBox = (idx: number) => refs.current[idx]?.focus();

  const onDigitChange = (index: number, raw: string) => {
    const clean = sanitizeCodeDigits(raw);
    if (clean.length > 1) {
      onChange(clean);
      return focusBox(Math.min(clean.length, CODE_LENGTH - 1));
    }
    onChange(applyDigitAtIndex(value, index, clean));
    if (clean && index < CODE_LENGTH - 1) focusBox(index + 1);
  };

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const clean = sanitizeCodeDigits(event.clipboardData.getData("text"));
    if (!clean) return;
    onChange(clean);
    focusBox(Math.min(clean.length, CODE_LENGTH - 1));
  };

  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0">
      <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend>
      <div className="flex items-center gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              refs.current[index] = el;
            }}
            id={index === 0 ? id : `${id}-${index}`}
            type="text"
            inputMode="numeric"
            maxLength={CODE_LENGTH}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1} of ${CODE_LENGTH}`}
            aria-invalid={error ? true : undefined}
            disabled={disabled}
            value={digit}
            onChange={(e) => onDigitChange(index, e.target.value)}
            onKeyDown={(e) => handleBoxKeyDown(index, digit, e, focusBox)}
            onPaste={onPaste}
            className={`h-14 w-12 rounded-[10px] bg-surface text-center text-xl font-bold text-ink sm:h-[60px] sm:w-[52px] ${
              error || digit ? "border-2 border-ink" : "border border-line"
            }`}
          />
        ))}
      </div>
      {error ? <CodeError message={error} /> : null}
    </fieldset>
  );
}
