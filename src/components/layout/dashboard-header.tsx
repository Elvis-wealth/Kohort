"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  LogOut,
  Mail,
  Menu,
  Settings,
} from "lucide-react";
import { getTutorInitials } from "./tutor-sidebar-data";
import { signOutAction } from "@/features/onboarding/actions";
import styles from "./dashboard-header.module.css";

const OPEN_DRAWER_EVENT = "kohorts-open-drawer";

export function DashboardHeader({
  userEmail,
  unreadNotifications = 0,
}: Readonly<{ userEmail: string; unreadNotifications?: number }>) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggingOut, startLogout] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);

  const initials = getTutorInitials(userEmail);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: globalThis.MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const openDrawer = () => {
    window.dispatchEvent(new Event(OPEN_DRAWER_EVENT));
  };

  const handleLogout = () => {
    setMenuOpen(false);
    startLogout(async () => {
      await signOutAction();
      // Full page load resets the auth form to the email step.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/auth?mode=login";
    });
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Open menu"
          onClick={openDrawer}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <Link href="/dashboard" className={styles.wordmark}>
          Kohorts
        </Link>
      </div>

      <div className={styles.right}>
        <Link href="/dashboard" className={styles.dashLink}>
          Dashboard
        </Link>

        <Link
          href="/notifications"
          className={styles.notifLink}
          aria-label={
            unreadNotifications > 0
              ? `Notifications, ${unreadNotifications} unread`
              : "Notifications"
          }
        >
          <Bell size={20} aria-hidden="true" />
          {unreadNotifications > 0 ? (
            <span className={styles.notifBadge} aria-hidden="true">
              {unreadNotifications}
            </span>
          ) : null}
        </Link>

        <div ref={menuRef} className={styles.userWrap}>
          <button
            type="button"
            className={styles.userButton}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={styles.userAvatar}>{initials}</span>
            <span className="sr-only"> account menu</span>
            <ChevronDown
              size={16}
              className={styles.chevron}
              aria-hidden="true"
            />
          </button>

          {menuOpen ? (
            <div role="menu" className={styles.userMenu}>
              <Link
                href="/dashboard/profile"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => setMenuOpen(false)}
              >
                <Settings size={16} aria-hidden="true" />
                <span>Settings</span>
              </Link>
              <a
                href="mailto:support@kohorts.app"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => setMenuOpen(false)}
              >
                <Mail size={16} aria-hidden="true" />
                <span>Contact us</span>
              </a>
              <Link
                href="/help"
                role="menuitem"
                className={styles.menuItem}
                onClick={() => setMenuOpen(false)}
              >
                <CircleHelp size={16} aria-hidden="true" />
                <span>Help</span>
              </Link>
              <button
                type="button"
                role="menuitem"
                className={styles.menuItem}
                disabled={isLoggingOut}
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
              </button>
              <div className={styles.menuDivider} role="separator" />
              <div className={styles.signedIn}>Signed in as {userEmail}</div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
