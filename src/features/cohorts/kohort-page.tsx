import Link from "next/link";
import type { PublicKohortPageData } from "./kohort-page-query";

function MobileKohortPage({ data }: Readonly<{ data: PublicKohortPageData }>) {
  return (
    <div className="box-border flex min-h-screen w-full flex-col bg-surface tracking-[-0.0075em] text-text lg:hidden">
      <header className="flex h-[56px] items-center justify-between border-b border-divider px-[16px]">
        <Link
          href="/"
          className="flex items-center gap-[8px] text-ink no-underline"
        >
          <span className="inline-flex h-[24px] w-[24px] items-center justify-center rounded-[7px] bg-ink text-[13px] font-bold text-surface">
            K
          </span>
          <span className="text-[16px] leading-[normal] font-bold">
            Kohorts
          </span>
        </Link>
        <Link
          href="/auth?mode=login"
          className="text-[14px] leading-[normal] font-semibold text-ink underline"
        >
          Sign in
        </Link>
      </header>

      <main className="flex flex-col">
        <div className="box-border flex h-[180px] items-end overflow-hidden bg-line-subtle">
          {data.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- cover is a public Vercel Blob URL
            <img
              src={data.coverImageUrl}
              alt={data.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="p-[16px] text-[12px] leading-[normal] text-secondary">
              Cover image
            </span>
          )}
        </div>

        <div className="flex flex-col gap-[18px] px-[16px] pt-[20px] pb-[24px]">
          <div className="flex flex-col gap-[8px]">
            <span className="self-start rounded-full bg-ink px-[10px] py-[4px] text-[12px] leading-[normal] font-semibold text-surface">
              Enrolment open
            </span>
            <h1 className="m-0 text-[26px] leading-[1.2] font-bold tracking-[-0.01em] text-text">
              {data.title}
            </h1>
            <p className="m-0 text-[15px] leading-[normal] text-secondary">
              with {data.tutorName}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-[10px]">
            <div className="flex flex-col gap-[2px] rounded-[12px] bg-bg p-[12px]">
              <span className="text-[12px] leading-[normal] text-muted">
                Price
              </span>
              <strong className="text-[18px] leading-[normal]">
                {data.priceFormatted}
              </strong>
            </div>
            <div className="flex flex-col gap-[2px] rounded-[12px] bg-bg p-[12px]">
              <span className="text-[12px] leading-[normal] text-muted">
                Seats left
              </span>
              <strong className="text-[18px] leading-[normal]">
                {data.seatsLeftLabel}
              </strong>
            </div>
            <div className="flex flex-col gap-[2px] rounded-[12px] bg-bg p-[12px]">
              <span className="text-[12px] leading-[normal] text-muted">
                Dates
              </span>
              <strong className="text-[15px] leading-[normal]">
                {data.datesLabel}
              </strong>
            </div>
            <div className="flex flex-col gap-[2px] rounded-[12px] bg-bg p-[12px]">
              <span className="text-[12px] leading-[normal] text-muted">
                Live classes
              </span>
              <strong className="text-[15px] leading-[normal]">
                {data.scheduleSummary}
              </strong>
            </div>
          </div>

          <p className="m-0 text-[15px] leading-[1.6]">{data.description}</p>

          {data.curriculum.length > 0 ? (
            <section className="flex flex-col gap-[10px]">
              <h2 className="m-0 text-[18px] leading-[normal] font-semibold">
                What you will learn
              </h2>
              <ol className="m-0 flex list-none flex-col gap-[8px] p-0 text-[15px] leading-[normal]">
                {data.curriculum.map((item) => (
                  <li key={item.week} className="flex gap-[12px]">
                    <strong className="w-[52px] flex-none">{item.week}</strong>
                    <span>{item.topic}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <section className="flex flex-col gap-[8px] rounded-[12px] border border-line-subtle p-[14px]">
            <h2 className="m-0 text-[16px] leading-[normal] font-semibold">
              Certificate
            </h2>
            <p className="m-0 text-[14px] leading-[1.5] text-secondary">
              Attend 70% of classes and get 70% of your assignments reviewed to
              earn a certificate anyone can verify.
            </p>
          </section>

          <section className="flex items-center gap-[12px] rounded-[12px] border border-line-subtle p-[14px]">
            <span className="inline-flex h-[48px] w-[48px] flex-none items-center justify-center rounded-full bg-line-subtle font-semibold">
              {data.tutorInitials}
            </span>
            <div className="flex flex-col gap-[2px]">
              <strong className="text-[15px] leading-[normal]">
                {data.tutorName}
              </strong>
              <span className="text-[13px] leading-[1.4] text-muted">
                Cohort tutor on Kohorts
              </span>
            </div>
          </section>

          <p className="m-0 text-[14px] leading-[normal] font-bold">
            No refunds after payment, except if the tutor cancels.
          </p>

          <Link
            href={data.checkoutHref}
            className="flex h-[52px] items-center justify-center rounded-[12px] bg-ink text-[17px] leading-[normal] font-semibold text-surface no-underline"
          >
            Enrol for {data.priceFormatted}
          </Link>

          <Link
            href="/help"
            className="text-center text-[13px] leading-[normal] text-muted underline"
          >
            Questions? Help
          </Link>
        </div>
      </main>
    </div>
  );
}

function DesktopKohortPage({ data }: Readonly<{ data: PublicKohortPageData }>) {
  return (
    <div className="hidden box-border min-h-screen w-full bg-surface tracking-[-0.0075em] text-text lg:block">
      <header className="mx-auto flex max-w-[1200px] items-center justify-between px-[clamp(16px,4vw,40px)] py-[20px]">
        <Link
          href="/"
          className="flex items-center gap-[10px] text-ink no-underline"
        >
          <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-ink text-[16px] font-bold text-surface">
            K
          </span>
          <span className="text-[20px] leading-[normal] font-bold">
            Kohorts
          </span>
        </Link>
        <Link
          href="/auth?mode=login"
          className="text-[15px] leading-[normal] font-semibold text-ink underline"
        >
          Sign in
        </Link>
      </header>

      <div className="mx-auto flex max-w-[1200px] flex-wrap items-stretch gap-[40px] px-[clamp(16px,4vw,40px)] pt-[8px] pb-[64px]">
        <main className="flex min-w-0 flex-[999_1_520px] flex-col gap-[28px]">
          <div className="box-border flex h-[320px] items-end overflow-hidden rounded-[20px] bg-line-subtle">
            {data.coverImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- cover is a public Vercel Blob URL
              <img
                src={data.coverImageUrl}
                alt={data.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="p-[20px] text-[13px] leading-[normal] text-secondary">
                Cover image
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[10px]">
            <span className="self-start rounded-full bg-ink px-[10px] py-[4px] text-[12px] leading-[normal] font-semibold text-surface">
              Enrolment open
            </span>
            <h1 className="m-0 text-[44px] leading-[1.1] font-bold tracking-[-0.02em] text-text">
              {data.title}
            </h1>
            <p className="m-0 text-[18px] leading-[normal] text-secondary">
              with {data.tutorName}
            </p>
          </div>

          <p className="m-0 max-w-[680px] text-[18px] leading-[1.6]">
            {data.description}
          </p>

          {data.curriculum.length > 0 ? (
            <section className="flex flex-col gap-[12px]">
              <h2 className="m-0 text-[22px] leading-[normal] font-semibold">
                What you will learn
              </h2>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-[10px]">
                {data.curriculum.map((item) => (
                  <div
                    key={item.week}
                    className="rounded-[12px] border border-line-subtle p-[14px] text-[15px] leading-[normal]"
                  >
                    <strong>{item.week}</strong>
                    <br />
                    <span className="text-secondary">{item.topic}</span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="flex items-center gap-[16px] rounded-[14px] border border-line-subtle p-[18px]">
            <span className="inline-flex h-[56px] w-[56px] flex-none items-center justify-center rounded-full bg-line-subtle font-semibold">
              {data.tutorInitials}
            </span>
            <div className="flex flex-col gap-[4px]">
              <strong className="text-[16px] leading-[normal]">
                {data.tutorName}
              </strong>
              <span className="text-[15px] leading-[normal] text-muted">
                Cohort tutor on Kohorts
              </span>
            </div>
          </section>
        </main>

        <aside className="box-border flex max-w-[420px] flex-[1_1_340px] flex-col gap-[32px] rounded-[20px] border-2 border-ink px-[36px] py-[40px]">
          <div className="flex flex-col gap-[8px]">
            <span className="text-[14px] leading-[normal] text-muted">
              One payment
            </span>
            <strong className="text-[40px] leading-[1] tracking-[-0.02em]">
              {data.priceFormatted}
            </strong>
          </div>

          <dl className="m-0 flex flex-col text-[16px] leading-[normal]">
            <div className="flex justify-between gap-[16px] border-t border-line-subtle py-[18px]">
              <dt className="text-muted">Dates</dt>
              <dd className="m-0 text-right">{data.datesLabel}</dd>
            </div>
            <div className="flex justify-between gap-[16px] border-t border-line-subtle py-[18px]">
              <dt className="text-muted">Classes</dt>
              <dd className="m-0 text-right">{data.scheduleSummary}</dd>
            </div>
            <div className="flex justify-between gap-[16px] border-t border-line-subtle py-[18px]">
              <dt className="text-muted">Format</dt>
              <dd className="m-0 text-right">{data.formatLabel}</dd>
            </div>
            <div className="flex justify-between gap-[16px] border-t border-line-subtle py-[18px]">
              <dt className="text-muted">Seats left</dt>
              <dd className="m-0 text-right font-semibold">
                {data.seatsLeftLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-[16px] border-t border-b border-line-subtle py-[18px]">
              <dt className="text-muted">Certificate</dt>
              <dd className="m-0 text-right">
                70% attendance,
                <br />
                70% work reviewed
              </dd>
            </div>
          </dl>

          <div className="mt-auto flex flex-col gap-[16px]">
            <Link
              href={data.checkoutHref}
              className="flex h-[56px] items-center justify-center rounded-[12px] bg-ink text-[17px] leading-[normal] font-semibold text-surface no-underline"
            >
              Enrol now
            </Link>
            <p className="m-0 text-center text-[15px] leading-[normal] font-bold">
              No refunds after payment, except if the tutor cancels.
            </p>
            <span className="text-center text-[13px] leading-[normal] text-muted">
              Card, bank transfer or USSD through Flutterwave.
            </span>
            <Link
              href="/help"
              className="text-center text-[13px] leading-[normal] text-muted underline"
            >
              Questions? Help
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function KohortPage({ data }: Readonly<{ data: PublicKohortPageData }>) {
  return (
    <>
      <MobileKohortPage data={data} />
      <DesktopKohortPage data={data} />
    </>
  );
}
