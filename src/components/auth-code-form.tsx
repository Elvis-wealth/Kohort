"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import {
  requestCodeAction,
  verifyCodeAction,
  type VerifyReason,
} from "@/features/onboarding/actions";
import { formatRetryWait } from "@/lib/auth/rate-limit";
import styles from "@/app/(auth)/auth.module.css";

interface AuthCodeFormProps {
  mode: "login" | "signup";
}

type Step = "email" | "code";

function headingFor(step: Step, isSignup: boolean): string {
  if (step === "code") return "Enter your code";
  return isSignup ? "Create your account" : "Log in to Kohorts";
}

function messageFor(
  reason: VerifyReason,
  attemptsLeft?: number,
  retryAfterSeconds?: number
): string {
  switch (reason) {
    case "locked":
      return "Too many attempts. Try again in 15 minutes.";
    case "rate-limited":
      return retryAfterSeconds
        ? `Too many attempts. Try again in ${formatRetryWait(retryAfterSeconds)}.`
        : "Too many attempts. Try again later.";
    case "expired":
      return "This code has expired. Kindly resend code.";
    case "wrong-code":
      return attemptsLeft === undefined
        ? "Incorrect code. Try again."
        : `Incorrect code. ${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left.`;
    case "no-account":
      return "No account found for this email. Sign up first.";
    case "no-code":
      return "No code found. Request a new code.";
    case "invalid":
      return "Invalid input. Try again.";
  }
}

const CODE_TTL_SECONDS = 5 * 60;

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidCode(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

function formatCountdown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function AuthCodeForm({ mode }: AuthCodeFormProps) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [codeError, setCodeError] = useState<string | undefined>(undefined);
  const [secondsLeft, setSecondsLeft] = useState(CODE_TTL_SECONDS);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (step !== "code" || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, secondsLeft]);

  const sendCode = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setEmailError("Enter your email address.");
      return;
    }
    if (!isValidEmail(normalizedEmail)) {
      setEmailError("Enter a valid email address");
      return;
    }
    if (isSignup && !consentAccepted) {
      setEmailError("You must agree to the Terms and Privacy Policy.");
      return;
    }
    setEmail(normalizedEmail);
    startTransition(async () => {
      try {
        const result = await requestCodeAction(
          normalizedEmail,
          isSignup ? "signup" : "login"
        );
        if (result.ok) {
          setEmailError(undefined);
          setSecondsLeft(CODE_TTL_SECONDS);
          setStep("code");
        } else if (result.reason === "locked") {
          setEmailError("Too many attempts. Try again in 15 minutes.");
        } else if (result.reason === "no-account") {
          setEmailError("No account found for this email. Sign up first.");
        } else if (result.reason === "already-exists") {
          setEmailError(
            "An account already exists for this email. Log in instead."
          );
        } else if (result.reason === "rate-limited") {
          setEmailError(
            `Too many code requests. Please wait ${formatRetryWait(result.retryAfterSeconds)} and try again.`
          );
        } else {
          setEmailError("Could not send a code. Try again.");
        }
      } catch {
        setEmailError("Could not send a code. Try again.");
      }
    });
  };

  const handleEmailSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendCode();
  };

  const handleResend = () => {
    const normalizedEmail = email.trim().toLowerCase();
    startTransition(async () => {
      try {
        const result = await requestCodeAction(
          normalizedEmail,
          isSignup ? "signup" : "login"
        );
        if (result.ok) {
          setCode("");
          setCodeError(undefined);
          setSecondsLeft(CODE_TTL_SECONDS);
        } else if (result.reason === "locked") {
          setCodeError("Too many attempts. Try again in 15 minutes.");
        } else if (result.reason === "rate-limited") {
          setCodeError(
            `Please wait ${formatRetryWait(result.retryAfterSeconds)} before requesting another code.`
          );
        } else {
          setCodeError("Could not send a code. Try again.");
        }
      } catch {
        setCodeError("Could not send a code. Try again.");
      }
    });
  };

  const handleCodeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setCodeError("Enter the 6-digit code.");
      return;
    }
    setCode(trimmedCode);
    startTransition(async () => {
      try {
        const result = await verifyCodeAction(
          normalizedEmail,
          trimmedCode,
          isSignup ? "signup" : "login",
          isSignup ? consentAccepted : undefined
        );
        if (result.ok) {
          router.push("/dashboard");
        } else {
          setCodeError(
            messageFor(
              result.reason,
              result.attemptsLeft,
              result.retryAfterSeconds
            )
          );
        }
      } catch {
        setCodeError("Something went wrong. Try again.");
      }
    });
  };

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.heading}>{headingFor(step, isSignup)}</h1>
        {step === "code" && (
          <p className={styles.subtext}>
            We sent a 6-digit code to {email}.{" "}
            {secondsLeft > 0
              ? `Expires in ${formatCountdown(secondsLeft)}.`
              : "This code has expired. Kindly resend code."}
          </p>
        )}
      </div>

      {step === "email" && (
        <form className={styles.step} onSubmit={handleEmailSubmit} noValidate>
          <TextInput
            id={`${mode}-email`}
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
            required
            value={email}
            error={emailError}
            onChange={(event) => {
              const value = event.target.value;
              setEmail(value);
              if (value.trim() === "" || isValidEmail(value)) {
                setEmailError(undefined);
              } else {
                setEmailError("Enter a valid email address");
              }
            }}
          />
          {isSignup && (
            <label htmlFor="tutor-consent" className={styles.checkboxRow}>
              <input
                id="tutor-consent"
                name="consent"
                type="checkbox"
                required
                checked={consentAccepted}
                onChange={(event) => {
                  setConsentAccepted(event.target.checked);
                  if (emailError) setEmailError(undefined);
                }}
                className={styles.checkbox}
              />
              <span className={styles.checkboxLabel}>
                I agree to the Terms and Privacy Policy
              </span>
            </label>
          )}
          <Button
            type="submit"
            variant="primary"
            fullWidth
            disabled={
              isPending ||
              !isValidEmail(email) ||
              (isSignup && !consentAccepted)
            }
          >
            {isSignup ? "Create account" : "Send code"}
          </Button>
        </form>
      )}

      {step === "code" && (
        <form className={styles.step} onSubmit={handleCodeSubmit} noValidate>
          <TextInput
            id={`${mode}-code`}
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            label="6-digit sign-in code"
            required
            value={code}
            error={codeError}
            onChange={(event) => {
              setCode(event.target.value);
              if (codeError) setCodeError(undefined);
            }}
          />
          <Button
            type="submit"
            variant={isSignup ? "primary" : "secondary"}
            fullWidth
            disabled={isPending || !isValidCode(code) || secondsLeft === 0}
          >
            {isSignup ? "Verify" : "Log in"}
          </Button>
          <div className={styles.codeLinks}>
            <button
              type="button"
              className={styles.codeLink}
              onClick={handleResend}
              disabled={isPending}
            >
              Resend code
            </button>
          </div>
        </form>
      )}

      <p
        className={`${styles.footer}${isSignup && step === "email" ? ` ${styles.footerSignup}` : ""}`}
      >
        {isSignup ? "Already have an account? " : "New to Kohorts? "}
        <Link
          href={isSignup ? "/auth?mode=login" : "/auth?mode=signup"}
          className={styles.switchLink}
        >
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </section>
  );
}
