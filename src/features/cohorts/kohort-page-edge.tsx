import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { PublicKohortPageData } from "./kohort-page-query";

function EdgeShell({
  cohortTitle,
  badge,
  heading,
  body,
  children,
}: Readonly<{
  cohortTitle?: string;
  badge: string;
  heading: string;
  body: string;
  children: React.ReactNode;
}>) {
  return (
    <div className="box-border flex min-h-screen w-full flex-col bg-surface tracking-[-0.0075em] text-text">
      <header className="box-border flex h-[60px] w-full items-center gap-[8px] border-b border-line-subtle bg-surface pr-[12px] pl-[16px]">
        <Link
          href="/"
          aria-label="Back"
          className="ml-[-10px] inline-flex h-[44px] w-[44px] items-center justify-center text-ink"
        >
          <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
        </Link>
        <span className="flex-1 truncate text-[16px] leading-[normal] font-semibold">
          Cohort
        </span>
      </header>
      <main className="mx-auto flex w-full max-w-[520px] flex-col gap-[14px] px-[16px] py-[24px]">
        {cohortTitle ? (
          <span className="text-[13px] leading-[normal] text-muted">
            {cohortTitle}
          </span>
        ) : null}
        <span className="self-start rounded-full border border-dashed border-ink px-[10px] py-[4px] text-[12px] leading-[normal] font-semibold">
          {badge}
        </span>
        <h1 className="m-0 text-[24px] leading-[1.2] font-bold tracking-[-0.01em] text-ink">
          {heading}
        </h1>
        <p className="m-0 text-[16px] leading-[1.55] text-secondary">{body}</p>
        {children}
      </main>
    </div>
  );
}

export function KohortPageNotFound() {
  return (
    <EdgeShell
      badge="Not found"
      heading="We cannot find this page"
      body="The link may be mistyped, or the tutor may have changed it. Ask whoever shared it to send it again."
    >
      <div className="flex flex-col gap-[10px]">
        <Link
          href="/"
          className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink px-[20px] text-[16px] leading-[normal] font-semibold text-surface no-underline"
        >
          Go to Kohorts
        </Link>
      </div>
    </EdgeShell>
  );
}

export function KohortPageEdgeState({
  data,
}: Readonly<{ data: PublicKohortPageData }>) {
  if (data.state === "closed") {
    return (
      <EdgeShell
        cohortTitle={data.title}
        badge="Enrolment closed"
        heading="Enrolment has closed"
        body={`This cohort started on ${data.startsLabel} and is no longer taking learners. ${data.tutorFirstName} runs a new cohort every few months.`}
      >
        <div className="flex flex-col gap-[10px]">
          <Link
            href="/"
            className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink px-[20px] text-[16px] leading-[normal] font-semibold text-surface no-underline"
          >
            Back to Kohorts
          </Link>
        </div>
      </EdgeShell>
    );
  }

  if (data.state === "sold-out") {
    return (
      <EdgeShell
        cohortTitle={data.title}
        badge="Full right now"
        heading="This cohort is full right now"
        body="Every seat is currently taken. A seat may open if someone in checkout does not finish paying."
      >
        {data.otherOpenCohort ? (
          <ul className="m-0 flex list-none flex-col gap-[8px] rounded-[12px] bg-bg px-[16px] py-[14px] text-[15px] leading-[normal]">
            <li>
              {data.tutorFirstName}&apos;s other open cohort:{" "}
              {data.otherOpenCohort.title} · {data.otherOpenCohort.startsLabel}
            </li>
          </ul>
        ) : null}
        <div className="flex flex-col gap-[10px]">
          {data.otherOpenCohort ? (
            <Link
              href={data.otherOpenCohort.href}
              className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink px-[20px] text-[16px] leading-[normal] font-semibold text-surface no-underline"
            >
              See {data.otherOpenCohort.title}
            </Link>
          ) : null}
          <Link
            href={`/${data.tutorSlug}/${data.cohortSlug}`}
            className="box-border flex h-[52px] items-center justify-center rounded-[12px] border border-line bg-surface px-[20px] text-[16px] leading-[normal] font-semibold text-ink no-underline"
          >
            Check again
          </Link>
        </div>
      </EdgeShell>
    );
  }

  if (data.state === "paused") {
    return (
      <EdgeShell
        cohortTitle={data.title}
        badge="Paused"
        heading="Enrolment is paused"
        body="The tutor has paused sign-ups for now. You cannot pay for this cohort until they open it again."
      >
        <div className="flex flex-col gap-[10px]">
          <Link
            href="/"
            className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink px-[20px] text-[16px] leading-[normal] font-semibold text-surface no-underline"
          >
            Back to Kohorts
          </Link>
        </div>
      </EdgeShell>
    );
  }

  return (
    <EdgeShell
      cohortTitle={data.title}
      badge="Cancelled"
      heading="This cohort was cancelled"
      body="The tutor cancelled this cohort. Anyone who paid gets a refund for the classes not held."
    >
      <div className="flex flex-col gap-[10px]">
        <Link
          href="/"
          className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink px-[20px] text-[16px] leading-[normal] font-semibold text-surface no-underline"
        >
          Back to Kohorts
        </Link>
      </div>
    </EdgeShell>
  );
}
