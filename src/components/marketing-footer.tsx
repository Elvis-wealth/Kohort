"use client";

import { PageContainer } from "@/components/page-container";
import {
  MARKETING_FOOTER_ITEMS,
  type MarketingViewId,
} from "@/components/marketing/nav";
import styles from "./marketing-footer.module.css";

interface MarketingFooterProps {
  activeView: MarketingViewId;
  onNavigate: (view: MarketingViewId) => void;
}

export function MarketingFooter({
  activeView,
  onNavigate,
}: MarketingFooterProps) {
  const links = MARKETING_FOOTER_ITEMS.filter((item) => item.id !== activeView);

  return (
    <footer className={styles.footer}>
      <PageContainer>
        <nav aria-label="Footer">
          <ul className={styles.linkList}>
            {links.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={styles.link}
                  onClick={() => onNavigate(item.id)}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </PageContainer>
    </footer>
  );
}
