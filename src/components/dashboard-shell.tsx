"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { LogoutButton } from "@/components/logout-button";
import styles from "./dashboard-shell.module.css";

export interface DashboardUser {
  email: string;
  role: string;
}

interface DashboardNavProps {
  open: boolean;
  user: DashboardUser;
  onNavigate: () => void;
}

function DashboardNav({ open, user, onNavigate }: DashboardNavProps) {
  return (
    <div
      id="dashboard-nav"
      className={`${styles.navPanel} ${open ? styles.navPanelOpen : ""}`}
    >
      <nav aria-label="Dashboard navigation">
        <ul className={styles.navList}>
          <li>
            <Link
              href="/dashboard"
              className={styles.navLink}
              aria-current="page"
              onClick={onNavigate}
            >
              Dashboard
            </Link>
          </li>
        </ul>
      </nav>
      <div className={styles.actions}>
        <p className={styles.user}>
          Signed in as <strong>{user.email}</strong> ({user.role})
        </p>
        <LogoutButton variant="secondary" fullWidth />
      </div>
    </div>
  );
}

export function DashboardShell({
  user,
  children,
}: Readonly<{ user: DashboardUser; children: ReactNode }>) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.topBar}>
          <Link href="/dashboard" className={styles.logo}>
            Kohorts
          </Link>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="dashboard-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <DashboardNav
          open={menuOpen}
          user={user}
          onNavigate={() => setMenuOpen(false)}
        />
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
