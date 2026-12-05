"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { PageContainer } from "@/components/page-container";
import {
  MARKETING_NAV_ITEMS,
  type MarketingViewId,
} from "@/components/marketing/nav";
import styles from "./marketing-header.module.css";

interface MarketingHeaderProps {
  activeView: MarketingViewId;
  onNavigate: (view: MarketingViewId) => void;
}

interface MarketingMenuProps {
  open: boolean;
  activeView: MarketingViewId;
  onNavigate: (view: MarketingViewId) => void;
  onClose: () => void;
}

function MarketingMenu({
  open,
  activeView,
  onNavigate,
  onClose,
}: MarketingMenuProps) {
  return (
    <div
      id="marketing-nav"
      className={`${styles.menu} ${open ? styles.menuOpen : ""}`}
    >
      <nav className={styles.nav} aria-label="Main navigation">
        <ul className={styles.navList}>
          {MARKETING_NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`${styles.navLink} ${active ? styles.navLinkActive : ""}`}
                  aria-current={active ? "true" : undefined}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                >
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className={styles.actions}>
        <Button href="/auth?mode=signup" variant="primary">
          Get Started
        </Button>
      </div>
    </div>
  );
}

export function MarketingHeader({
  activeView,
  onNavigate,
}: MarketingHeaderProps) {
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
    <header className={styles.header}>
      <PageContainer>
        <div className={styles.desktopRow}>
          <div className={styles.bar}>
            <Link
              href="/"
              className={styles.logo}
              onClick={() => onNavigate("home")}
            >
              Kohorts
            </Link>
            <button
              type="button"
              className={styles.menuButton}
              aria-expanded={menuOpen}
              aria-controls="marketing-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
          <MarketingMenu
            open={menuOpen}
            activeView={activeView}
            onNavigate={onNavigate}
            onClose={() => setMenuOpen(false)}
          />
        </div>
      </PageContainer>
    </header>
  );
}
