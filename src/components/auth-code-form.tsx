"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Button } from "@/components/button";
import { TextInput } from "@/components/text-input";
import styles from "@/app/(auth)/auth.module.css";

interface AuthCodeFormProps {
  mode: "login" | "signup";
}

function ConsentField() {
  return (
    <label htmlFor="tutor-consent" className={styles.checkboxRow}>
      <input
        id="tutor-consent"
        name="consent"
        type="checkbox"
        required
        className={styles.checkbox}
      />
      <span className={styles.checkboxLabel}>
        I agree to the Terms and Privacy Policy
      </span>
    </label>
  );
}

function EmailStep({ mode, isSignup }: { mode: string; isSignup: boolean }) {
  return (
    <fieldset className={styles.stepGroup}>
      <legend className={styles.stepLegend}>Step 1: Email</legend>
      <TextInput
        id={`${mode}-email`}
        name="email"
        type="email"
        label="Email address"
        autoComplete="email"
        placeholder="you@example.com"
        required
      />
      {isSignup ? <ConsentField /> : null}
      <Button type="submit" variant="primary" fullWidth>
        Send code
      </Button>
    </fieldset>
  );
}

function CodeStep({ mode, isSignup }: { mode: string; isSignup: boolean }) {
  return (
    <fieldset className={styles.stepGroup}>
      <legend className={styles.stepLegend}>Step 2: 6-digit code</legend>
      <TextInput
        id={`${mode}-code`}
        name="code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        label="6-digit sign-in code"
        placeholder="123456"
      />
      <Button type="submit" variant="secondary" fullWidth>
        {isSignup ? "Create account" : "Log in"}
      </Button>
    </fieldset>
  );
}

export function AuthCodeForm({ mode }: AuthCodeFormProps) {
  const isSignup = mode === "signup";
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h1 className={styles.heading}>
          {isSignup ? "Create your account" : "Log in to Kohorts"}
        </h1>
        <p className={styles.subtext}>
          We will send a 6-digit sign-in code to your email.
        </p>
      </div>
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <EmailStep mode={mode} isSignup={isSignup} />
        <hr className={styles.divider} />
        <CodeStep mode={mode} isSignup={isSignup} />
      </form>
      <p className={styles.footer}>
        {isSignup ? "Already have an account? " : "New to Kohorts? "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className={styles.switchLink}
        >
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </section>
  );
}
