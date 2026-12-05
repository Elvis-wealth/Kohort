"use client";

import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/logout-button";
import { PageContainer } from "@/components/page-container";
import { getSignedInUserAction } from "@/features/onboarding/actions";
import styles from "./session-card.module.css";

interface SignedInUser {
  email: string;
  role: string;
}

export function SessionCard() {
  const [user, setUser] = useState<SignedInUser | null>(null);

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

  return (
    <div className={styles.wrapper}>
      <PageContainer>
        <section className={styles.card} aria-label="Active session">
          <p className={styles.text}>
            Signed in as <strong>{user.email}</strong>{" "}
            <span className={styles.role}>({user.role})</span>
          </p>
          <LogoutButton variant="secondary" />
        </section>
      </PageContainer>
    </div>
  );
}
