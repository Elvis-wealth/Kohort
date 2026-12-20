"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition, type FormEvent } from "react";
import { signOutAction } from "@/features/onboarding/actions";
import { saveTutorProfileAction } from "./actions";
import { IntegrationsDrawer } from "./integrations-drawer";
import type { TutorProfileData } from "./tutor-profile-query";

function truncatePreview(text: string): string {
  const clean = text.trim();
  if (!clean) return "Cohort tutor on Kohorts";
  return clean.length > 42 ? `${clean.slice(0, 42).trimEnd()}…` : clean;
}

function liveInitials(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return fallback;
}

export function TutorProfile({ data }: Readonly<{ data: TutorProfileData }>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState(data.name);
  const [bio, setBio] = useState("");
  const [instagram, setInstagram] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [saving, startSaving] = useTransition();
  const [signingOut, startSignOut] = useTransition();

  const integrationsOpen = searchParams.get("panel") === "connected-apps";

  const closeIntegrations = useCallback(() => {
    router.replace("/dashboard/profile", { scroll: false });
  }, [router]);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fd = new FormData();
    fd.set("name", name);
    fd.set("bio", bio);
    startSaving(async () => {
      const res = await saveTutorProfileAction(fd);
      setNotice({ ok: res.ok, text: res.message });
      if (res.ok) router.refresh();
    });
  };

  const handleSignOut = () => {
    startSignOut(async () => {
      await signOutAction();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/auth?mode=login";
    });
  };

  const initials = liveInitials(name, data.initials);
  const activeNoun =
    data.activeCohortsCount === 1 ? "active cohort" : "active cohorts";
  const linksNoun = data.linkedCohortsCount === 1 ? "cohort" : "cohorts";

  return (
    <form
      onSubmit={handleSave}
      noValidate
      className="box-border flex min-h-[1160px] flex-col gap-[16px] px-[clamp(16px,3vw,40px)] pt-[24px] pb-[48px] tracking-[-0.0075em] text-text"
    >
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <h1 className="m-0 text-[36px] leading-[normal] font-bold tracking-[-0.01em] text-ink">
          Profile and settings
        </h1>
        <button
          type="submit"
          disabled={saving}
          className="h-[44px] cursor-pointer rounded-[10px] border-0 bg-ink px-[18px] text-[15px] leading-[normal] font-semibold text-surface disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>

      {notice ? (
        <p
          role={notice.ok ? "status" : "alert"}
          className="m-0 rounded-[10px] border border-ink bg-surface px-[16px] py-[12px] text-[14px] text-ink"
        >
          {notice.text}
        </p>
      ) : null}

      <div className="flex flex-wrap items-start gap-[16px]">
        <section className="flex min-w-0 flex-[3_1_460px] flex-col gap-[16px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
          <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
            Public profile
          </h2>

          <div className="flex flex-wrap items-center gap-[16px]">
            <span className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-line-subtle text-[24px] font-semibold">
              {initials}
            </span>
            <button
              type="button"
              disabled
              className="h-[40px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink opacity-60"
            >
              Change photo
            </button>
            <span className="text-[13px] leading-[normal] text-subtle">
              JPG or PNG, resized to 1,200 px
            </span>
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="profile-name"
              className="text-[14px] leading-[normal] font-medium"
            >
              Name shown to learners
            </label>
            <input
              id="profile-name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="box-border h-[44px] rounded-[10px] border border-line px-[14px] text-[15px] leading-[normal]"
            />
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="profile-bio"
              className="text-[14px] leading-[normal] font-medium"
            >
              Bio
            </label>
            <textarea
              id="profile-bio"
              name="bio"
              rows={4}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell learners about your experience and how you teach."
              className="rounded-[10px] border border-line px-[14px] py-[12px] text-[15px] leading-[1.5]"
            />
            <span className="self-end text-[13px] leading-[normal] text-subtle">
              {bio.length} of 500
            </span>
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-[12px]">
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="profile-ig"
                className="text-[14px] leading-[normal] font-medium"
              >
                Instagram
              </label>
              <input
                id="profile-ig"
                name="instagram"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="instagram.com/yourhandle"
                className="box-border h-[44px] rounded-[10px] border border-line px-[14px] text-[15px] leading-[normal]"
              />
            </div>
            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="profile-li"
                className="text-[14px] leading-[normal] font-medium"
              >
                LinkedIn
              </label>
              <input
                id="profile-li"
                name="linkedin"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="linkedin.com/in/yourprofile"
                className="box-border h-[44px] rounded-[10px] border border-line px-[14px] text-[15px] leading-[normal]"
              />
            </div>
          </div>
        </section>

        <aside className="flex min-w-0 flex-[2_1_300px] flex-col gap-[12px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
          <span className="text-[13px] leading-[normal] text-muted">
            How it looks on your Kohort Pages
          </span>
          <div className="flex items-center gap-[12px] rounded-[12px] border border-line-subtle p-[16px]">
            <span className="inline-flex h-[48px] w-[48px] flex-none items-center justify-center rounded-full bg-line-subtle font-semibold">
              {initials}
            </span>
            <div className="flex min-w-0 flex-col gap-[2px]">
              <strong className="truncate text-[15px] leading-[normal]">
                {name.trim() || "Kohorts Tutor"}
              </strong>
              <span className="truncate text-[13px] leading-[normal] text-muted">
                {truncatePreview(bio)}
              </span>
            </div>
          </div>
          <Link
            href={data.sampleKohortPageHref ?? "/dashboard/cohorts"}
            className="text-[14px] leading-[normal] font-semibold text-ink underline"
          >
            Open a Kohort Page
          </Link>
        </aside>
      </div>

      <section className="flex flex-col gap-[14px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
        <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
          Connected apps
        </h2>
        <div className="flex items-center justify-between gap-[12px] text-[14px] leading-[normal]">
          <span className="flex flex-col gap-[2px]">
            <strong className="text-[15px]">Google Drive</strong>
            <span className="text-muted">
              Not connected · for class recordings
            </span>
          </span>
          <Link
            href="/dashboard/profile?panel=connected-apps"
            className="box-border inline-flex h-[40px] items-center rounded-[10px] border border-line px-[14px] text-[14px] leading-[normal] font-semibold text-ink no-underline"
          >
            Manage
          </Link>
        </div>
        <div className="flex items-center justify-between gap-[12px] border-t border-divider pt-[14px] text-[14px] leading-[normal]">
          <span className="flex flex-col gap-[2px]">
            <strong className="text-[15px]">
              Payout account and class links
            </strong>
            <span className="text-muted">
              Links for {data.linkedCohortsCount} {linksNoun}
            </span>
          </span>
          <Link
            href="/dashboard/profile?panel=connected-apps"
            className="box-border inline-flex h-[40px] items-center rounded-[10px] border border-line px-[14px] text-[14px] leading-[normal] font-semibold text-ink no-underline"
          >
            Manage
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-[14px] rounded-[16px] border border-line-subtle bg-surface p-[24px]">
        <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
          Account
        </h2>
        <div className="flex flex-wrap items-center justify-between gap-[12px]">
          <div className="flex flex-col">
            <span className="text-[14px] leading-[normal] text-muted">
              Sign-in email
            </span>
            <span className="text-[15px] leading-[normal] font-semibold">
              {data.email}
            </span>
          </div>
          <button
            type="button"
            disabled
            className="h-[40px] cursor-not-allowed rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink opacity-60"
          >
            Change email
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[12px] border-t border-divider pt-[14px]">
          <span className="text-[15px] leading-[normal]">
            Sign out of Kohorts on this device
          </span>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="h-[40px] cursor-pointer rounded-[10px] border border-line bg-surface px-[14px] text-[14px] leading-[normal] font-semibold text-ink disabled:opacity-60"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[12px] border-t border-divider pt-[14px]">
          <div className="flex max-w-[560px] flex-col gap-[2px]">
            <span className="text-[15px] leading-[normal] font-semibold">
              Delete account
            </span>
            <span className="text-[14px] leading-[normal] text-muted">
              {data.activeCohortsCount > 0
                ? `Finish or cancel your ${data.activeCohortsCount} ${activeNoun} first. After that, your data is erased within 30 days.`
                : "Your account and personal data are erased within 30 days."}
            </span>
          </div>
          <button
            type="button"
            disabled
            className="h-[40px] cursor-not-allowed rounded-[10px] border-0 bg-line-subtle px-[14px] text-[14px] leading-[normal] font-semibold text-subtle"
          >
            Delete account
          </button>
        </div>
      </section>

      {integrationsOpen ? (
        <IntegrationsDrawer
          tutorEmail={data.email}
          cohortLinks={data.cohortLinks}
          onClose={closeIntegrations}
        />
      ) : null}
    </form>
  );
}
