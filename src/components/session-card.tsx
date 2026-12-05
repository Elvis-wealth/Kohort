"use client";

import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/button";
import { PageContainer } from "@/components/page-container";
import {
  getSignedInUserAction,
  signOutAction,
} from "@/features/onboarding/actions";
import styles from "./session-card.module.css";

interface SignedInUser {
  email: string;
  role: string;
}

export function SessionCard() {
  const [user, setUser] = useState<SignedInUser | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let active = true;
    void getSignedInUserAction().then((result) => {
      if (active) setUser(result);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!user) return null;

  const handleLogout = () => {
    startTransition(async () => {
      await signOutAction();
      setUser(null);
    });
  };

  return (
    <div className={styles.wrapper}>
      <PageContainer>
        <section className={styles.card} aria-label="Active session">
          <p className={styles.text}>
            Signed in as <strong>{user.email}</strong>{" "}
            <span className={styles.role}>({user.role})</span>
          </p>
          <Button
            type="button"
            variant="secondary"
            disabled={isPending}
            onClick={handleLogout}
          >
            {isPending ? "Logging out..." : "Log out"}
          </Button>
        </section>
      </PageContainer>
    </div>
  );
}
