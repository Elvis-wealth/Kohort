"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FocusEvent,
  type MouseEvent,
  type RefObject,
} from "react";
import { CircleHelp, LogOut, Mail, Settings, X } from "lucide-react";
import {
  TUTOR_NAV_SECTIONS,
  TUTOR_TAIL_ITEMS,
  formatPositiveCount,
  formatTutorName,
  getTutorInitials,
  hasRailIndicator,
  type TutorNavItem,
  type TutorSidebarActive,
  type TutorSidebarCounts,
} from "./tutor-sidebar-data";
import { signOutAction } from "@/features/onboarding/actions";
import styles from "./tutor-sidebar.module.css";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const OPEN_DRAWER_EVENT = "kohorts-open-drawer";

const MAIN_NAV_ITEMS: readonly TutorNavItem[] = TUTOR_NAV_SECTIONS.flatMap(
  (section) => section.items
);
const TAIL_ITEMS: readonly TutorNavItem[] = TUTOR_TAIL_ITEMS.filter(
  (item) => item.key !== "help"
);

interface TooltipState {
  label: string;
  top: number;
}

function ItemTrailing({
  itemKey,
  counts,
}: Readonly<{ itemKey: TutorNavItem["key"]; counts?: TutorSidebarCounts }>) {
  if (!counts) return null;
  if (itemKey === "cohorts") {
    const val = formatPositiveCount(counts.cohorts);
    return val ? <span className={styles.countPlain}>{val}</span> : null;
  }
  if (itemKey === "learners") {
    const val = formatPositiveCount(counts.learners);
    return val ? <span className={styles.countPlain}>{val}</span> : null;
  }
  if (itemKey === "classes" && counts.nextClassChip?.trim()) {
    return <span className={styles.countChip}>{counts.nextClassChip}</span>;
  }
  if (itemKey === "submissions") {
    const val = formatPositiveCount(counts.submissions);
    return val ? <span className={styles.countBadge}>{val}</span> : null;
  }
  return null;
}

function SidebarNavLink({
  item,
  active,
  counts,
  activeRef,
  onNavigate,
  onShowTip,
  onHideTip,
}: Readonly<{
  item: TutorNavItem;
  active: TutorSidebarActive;
  counts?: TutorSidebarCounts;
  activeRef: RefObject<HTMLAnchorElement | null>;
  onNavigate: () => void;
  onShowTip: (label: string, el: HTMLElement) => void;
  onHideTip: () => void;
}>) {
  const isActive = item.key === active;
  const Icon = item.icon;
  const showDot = hasRailIndicator(item.key, counts);

  return (
    <Link
      ref={isActive ? activeRef : undefined}
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      onClick={onNavigate}
      onMouseEnter={(e: MouseEvent<HTMLAnchorElement>) =>
        onShowTip(item.label, e.currentTarget)
      }
      onMouseLeave={onHideTip}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) =>
        onShowTip(item.label, e.currentTarget)
      }
      onBlur={onHideTip}
      className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
    >
      <Icon size={18} className="shrink-0" aria-hidden="true" />
      <span className={styles.itemLabel}>{item.label}</span>
      <ItemTrailing itemKey={item.key} counts={counts} />
      {showDot ? <span className={styles.railDot} aria-hidden="true" /> : null}
    </Link>
  );
}

function useScrollFades(scrollRef: RefObject<HTMLDivElement | null>) {
  const [fades, setFades] = useState({ top: false, bottom: false });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      const top = el.scrollTop > 2;
      const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 2;
      setFades((prev) =>
        prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
      );
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [scrollRef]);

  return fades;
}

function useDrawerFocusTrap(
  open: boolean,
  navRef: RefObject<HTMLElement | null>,
  closeBtnRef: RefObject<HTMLButtonElement | null>,
  onClose: () => void
) {
  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !navRef.current) return;
      const nodes = Array.from(
        navRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((n) => n.offsetParent !== null);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, navRef, closeBtnRef, onClose]);
}

export interface TutorSidebarProps {
  active?: TutorSidebarActive;
  counts?: TutorSidebarCounts;
  userEmail?: string;
}

const ALL_ITEMS = [...MAIN_NAV_ITEMS, ...TAIL_ITEMS];

function resolveActive(
  pathname: string | null,
  fallback: TutorSidebarActive
): TutorSidebarActive {
  if (!pathname) return fallback;
  const match = ALL_ITEMS.find(
    (item) => item.href !== "/dashboard" && pathname.startsWith(item.href)
  );
  return match ? match.key : fallback;
}

export function TutorSidebar({
  active = "dashboard",
  counts,
  userEmail = "",
}: Readonly<TutorSidebarProps>) {
  const pathname = usePathname();
  const currentActive = resolveActive(pathname, active);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [isLoggingOut, startLogout] = useTransition();

  const navRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const fades = useScrollFades(scrollRef);
  const displayName = formatTutorName(userEmail);
  const initials = getTutorInitials(displayName);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [currentActive]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useDrawerFocusTrap(drawerOpen, navRef, closeBtnRef, closeDrawer);

  useEffect(() => {
    const open = () => setDrawerOpen(true);
    window.addEventListener(OPEN_DRAWER_EVENT, open);
    return () => window.removeEventListener(OPEN_DRAWER_EVENT, open);
  }, []);

  const showTip = (label: string, el: HTMLElement) => {
    if (window.innerWidth < 1024) return;
    const rect = el.getBoundingClientRect();
    setTooltip({ label, top: rect.top + rect.height / 2 });
  };
  const hideTip = () => setTooltip(null);

  const handleLogout = () => {
    closeDrawer();
    startLogout(async () => {
      await signOutAction();
      // Full page load resets the auth form to the email step.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/auth?mode=login";
    });
  };

  return (
    <div className={styles.railSlot}>
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={`${styles.backdrop} ${drawerOpen ? styles.backdropOpen : ""}`}
      />

      <nav
        ref={navRef}
        id="tutor-sidebar-nav"
        aria-label="Main"
        data-drawer-open={drawerOpen ? "true" : "false"}
        className={styles.sidebar}
      >
        <div className={styles.header}>
          <Link
            href="/dashboard"
            className={styles.brand}
            onClick={closeDrawer}
          >
            Kohorts
          </Link>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.drawerClose}
            aria-label="Close menu"
            onClick={closeDrawer}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div
          className={styles.navWrap}
          data-fade-top={fades.top ? "true" : "false"}
          data-fade-bottom={fades.bottom ? "true" : "false"}
        >
          <div ref={scrollRef} className={styles.navScroll}>
            {MAIN_NAV_ITEMS.map((item) => (
              <SidebarNavLink
                key={item.key}
                item={item}
                active={currentActive}
                counts={counts}
                activeRef={activeRef}
                onNavigate={closeDrawer}
                onShowTip={showTip}
                onHideTip={hideTip}
              />
            ))}
            <div className={styles.tailDivider}>
              {TAIL_ITEMS.map((item) => (
                <SidebarNavLink
                  key={item.key}
                  item={item}
                  active={currentActive}
                  counts={counts}
                  activeRef={activeRef}
                  onNavigate={closeDrawer}
                  onShowTip={showTip}
                  onHideTip={hideTip}
                />
              ))}
            </div>
          </div>
        </div>

        <div className={styles.drawerFooter}>
          <div className={styles.drawerUser}>
            <span className={styles.drawerAvatar} aria-hidden="true">
              {initials}
            </span>
            <div className={styles.drawerUserMeta}>
              <span className={styles.drawerUserName}>{displayName}</span>
              <span className={styles.drawerEmail}>
                Signed in as {userEmail}
              </span>
            </div>
          </div>
          <div className={styles.drawerActions}>
            <Link
              href="/dashboard/profile"
              className={styles.drawerItem}
              onClick={closeDrawer}
            >
              <Settings size={18} aria-hidden="true" />
              <span>Settings</span>
            </Link>
            <a
              href="mailto:support@kohorts.app"
              className={styles.drawerItem}
              onClick={closeDrawer}
            >
              <Mail size={18} aria-hidden="true" />
              <span>Contact us</span>
            </a>
            <Link
              href="/help"
              className={styles.drawerItem}
              onClick={closeDrawer}
            >
              <CircleHelp size={18} aria-hidden="true" />
              <span>Help</span>
            </Link>
          </div>
          <button
            type="button"
            className={styles.drawerLogout}
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut size={18} aria-hidden="true" />
            <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
          </button>
        </div>

        {tooltip ? (
          <span
            role="tooltip"
            className={styles.tooltip}
            style={{ top: tooltip.top }}
          >
            {tooltip.label}
          </span>
        ) : null}
      </nav>
    </div>
  );
}
