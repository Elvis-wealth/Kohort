"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";
import { PageContainer } from "@/components/page-container";
import { SessionCard } from "@/components/session-card";
import {
  AboutView,
  FaqView,
  PricingView,
  PrivacyView,
  RefundView,
  TermsView,
  TestimonialsView,
} from "@/components/marketing/views";
import {
  MARKETING_VIEW_TITLES,
  type MarketingViewId,
} from "@/components/marketing/nav";
import styles from "./page.module.css";

function HomeHero() {
  return (
    <section className={styles.hero}>
      <PageContainer>
        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            <h1 className={styles.headline}>Run paid cohorts.</h1>
            <p className={styles.supporting}>
              Track learner progress weekly,
              <br />
              issue verified certificates automatically.
            </p>
          </div>
          <Button href="/auth?mode=signup" variant="primary">
            Get Started
          </Button>
        </div>
      </PageContainer>
    </section>
  );
}

export default function HomePage() {
  const [view, setView] = useState<MarketingViewId>("home");

  useEffect(() => {
    const title = MARKETING_VIEW_TITLES[view];
    document.title = title;
    const observer = new MutationObserver(() => {
      if (document.title !== title) document.title = title;
    });
    observer.observe(document.head, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [view]);

  return (
    <div className={styles.page}>
      <MarketingHeader activeView={view} onNavigate={setView} />
      <main className={styles.main}>
        <SessionCard />
        {view === "home" && <HomeHero />}
        {view === "pricing" && <PricingView />}
        {view === "testimonials" && <TestimonialsView />}
        {view === "about" && <AboutView />}
        {view === "faq" && <FaqView />}
        {view === "privacy" && <PrivacyView />}
        {view === "terms" && <TermsView />}
        {view === "refund" && <RefundView />}
      </main>
      <MarketingFooter activeView={view} onNavigate={setView} />
    </div>
  );
}
