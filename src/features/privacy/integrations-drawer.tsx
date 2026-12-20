"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X } from "lucide-react";
import type { CohortIntegrationRow } from "./tutor-profile-query";

export function IntegrationsDrawer({
  tutorEmail,
  cohortLinks,
  onClose,
}: Readonly<{
  tutorEmail: string;
  cohortLinks: readonly CohortIntegrationRow[];
  onClose: () => void;
}>) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className="fixed inset-0 z-40 bg-overlay"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="integrations-drawer-title"
        className="fixed top-0 right-0 bottom-0 z-50 box-border flex w-[min(560px,100%)] flex-col border-l border-line-subtle bg-bg tracking-[-0.0075em] text-text"
      >
        <header className="box-border flex h-[64px] flex-none items-center justify-between gap-[12px] border-b border-line-subtle bg-surface pr-[12px] pl-[24px]">
          <div className="flex min-w-0 flex-col">
            <span className="text-[12px] leading-[normal] font-semibold tracking-[0.06em] text-subtle uppercase">
              Connected apps
            </span>
            <h2
              id="integrations-drawer-title"
              className="m-0 truncate text-[18px] leading-[normal] font-semibold text-ink"
            >
              Integrations
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-[44px] w-[44px] flex-none cursor-pointer items-center justify-center border-0 bg-transparent text-ink"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-[20px] overflow-y-auto p-[24px]">
          <div className="mb-[4px] flex flex-col gap-[6px]">
            <p className="m-0 text-[15px] leading-[normal] text-muted">
              The outside tools Kohorts works with
            </p>
          </div>

          <section className="flex flex-wrap items-start gap-[16px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
            <span className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-[12px] bg-fill text-[18px] font-bold">
              G
            </span>
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-[6px]">
              <div className="flex flex-wrap items-center gap-[10px]">
                <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
                  Google Drive
                </h2>
                <span className="rounded-full border border-line px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-muted">
                  Not connected
                </span>
              </div>
              <span className="text-[14px] leading-[normal] text-secondary">
                {tutorEmail} · for attaching Meet recordings
              </span>
              <span className="text-[13px] leading-[normal] text-subtle">
                Kohorts only sees the files you pick. It cannot read the rest of
                your Drive.
              </span>
            </div>
            <button
              type="button"
              disabled
              className="h-[40px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink opacity-60"
            >
              Connect
            </button>
          </section>

          <section className="flex flex-wrap items-start gap-[16px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
            <span className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-[12px] bg-fill text-[18px] font-bold">
              ₦
            </span>
            <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-[6px]">
              <div className="flex flex-wrap items-center gap-[10px]">
                <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
                  Payout account (Flutterwave)
                </h2>
                <span className="rounded-full border border-line px-[10px] py-[4px] text-[13px] leading-[normal] font-semibold text-muted">
                  Not set up
                </span>
              </div>
              <span className="text-[14px] leading-[normal] text-secondary">
                No bank account linked yet
              </span>
              <span className="text-[13px] leading-[normal] text-subtle">
                Each payment is split by Flutterwave and your share goes
                straight to this account. Changing it needs a new check by
                Kohorts.
              </span>
            </div>
            <button
              type="button"
              disabled
              className="h-[40px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink opacity-60"
            >
              Change account
            </button>
          </section>

          <section className="flex flex-col gap-[4px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
            <h2 className="m-0 mb-[8px] text-[18px] leading-[normal] font-semibold">
              Class and community links, per cohort
            </h2>
            {cohortLinks.length === 0 ? (
              <p className="m-0 border-t border-divider pt-[14px] text-[14px] text-muted">
                No cohorts yet.
              </p>
            ) : (
              cohortLinks.map((cohort) => (
                <div
                  key={cohort.id}
                  className="flex flex-wrap items-center gap-x-[16px] gap-y-[8px] border-t border-divider py-[14px]"
                >
                  <span className="flex-[1_1_220px] text-[15px] leading-[normal] font-semibold">
                    {cohort.title}
                  </span>
                  <span className="flex-[1_1_200px] text-[14px] leading-[normal] text-secondary">
                    Class: {cohort.classToolLabel}
                  </span>
                  <span className="flex-[1_1_200px] text-[14px] leading-[normal] text-secondary">
                    Community: {cohort.communityLabel}
                  </span>
                  <Link
                    href={cohort.editHref}
                    className="text-[14px] leading-[normal] font-semibold text-ink underline"
                  >
                    Edit
                  </Link>
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </>
  );
}
