import { PageContainer } from "@/components/page-container";
import styles from "./views.module.css";

export function PricingView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>Pricing</h1>
          <div className={styles.card}>
            <p className={styles.feeValue}>6.5% per sale</p>
            <p className={styles.body}>
              Kohorts charges a 6.5% platform fee on each paid enrolment, with
              VAT added on top as a separate line.
            </p>
            <p className={styles.lead}>
              Flutterwave processing fees also apply.
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

const PLACEHOLDER_CARDS = [1, 2, 3] as const;

export function TestimonialsView() {
  return (
    <section className={styles.section}>
      <PageContainer>
        <div className={styles.stack}>
          <h1 className={styles.heading}>Testimonials</h1>
          <div className={styles.grid}>
            {PLACEHOLDER_CARDS.map((slot) => (
              <article key={slot} className={styles.card}>
                <p className={styles.body}>
                  Placeholder: real tutor quote goes here
                </p>
              </article>
            ))}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

export function AboutView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>About Kohorts</h1>
          <p className={styles.lead}>
            Kohorts is a web app where bootcamp tutors sell, run and certify
            paid cohorts in one place, replacing forms, spreadsheets and
            scattered links.
          </p>
          <div className={styles.card}>
            <h2 className={styles.subheading}>The problem</h2>
            <p className={styles.body}>
              Bootcamp tutors often run paid cohorts across separate forms,
              payment screenshots, spreadsheets and chat threads. Class links,
              recordings and assignments get lost, tutors cannot see who is
              falling behind in time, and certificates are made by hand.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Our core bet</h2>
            <p className={styles.body}>
              Tutors see who is falling behind every week, and learners earn
              verified certificates automatically.
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    question: "What is the platform fee?",
    answer:
      "Kohorts charges a 6.5% platform fee per sale, with VAT added on top as its own line. Flutterwave processing fees also apply.",
  },
  {
    question: "How do payments and payouts work?",
    answer:
      "Learners pay the full cohort price through Flutterwave using card, bank transfer or USSD. Each payment splits to the tutor's verified Nigerian bank subaccount, so Kohorts never holds the tutor's share.",
  },
  {
    question: "How are class recordings shared?",
    answer:
      "Tutors attach Google Meet recordings from their Google Drive using Google Picker or paste recording links from Zoom, Teams or other tools. Enrolled learners watch recordings from the class page.",
  },
  {
    question: "How do learners earn certificates?",
    answer:
      "On the cohort end date, Kohorts automatically issues a PDF certificate with a public verification page to every learner who reaches at least 70% attendance and 70% reviewed assignments.",
  },
  {
    question: "What is the refund policy?",
    answer:
      "There are no refunds after payment, except when a tutor cancels a cohort. Before the first class, learners receive a full refund; after the first class, learners receive a pro-rata refund for classes not held.",
  },
  {
    question: "Who is Kohorts for?",
    answer:
      "Kohorts is built for solo tutors in Nigeria running paid, live online bootcamps of up to 100 learners, their teaching assistants, and adult learners aged 18 or older.",
  },
] as const;

export function FaqView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>Frequently asked questions</h1>
          <div className={styles.accordionList}>
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className={styles.accordionItem}>
                <summary className={styles.accordionTrigger}>
                  {item.question}
                </summary>
                <p className={styles.accordionBody}>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

export function PrivacyView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>Privacy Policy</h1>
          <p className={styles.lead}>
            What data Kohorts collects and how it is handled, aligned with the
            Nigeria Data Protection Act 2023.
          </p>
          <div className={styles.card}>
            <h2 className={styles.subheading}>What we collect</h2>
            <p className={styles.body}>
              Learner: name, email, phone, submissions, attendance and login
              times. Tutor: name, phone, email, ID document and bank account
              details.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Who can see it</h2>
            <p className={styles.body}>
              A learner&apos;s data is visible to their tutor. Teaching
              assistants see only what their role allows.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Retention and deletion</h2>
            <p className={styles.body}>
              Tutor ID images are deleted 30 days after the admin decision;
              Kohorts keeps the decision, date and admin name. Learner data is
              deleted 2 years after the cohort ends. Payment records are kept 6
              years for tax, with personal fields removed on account deletion.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Your rights</h2>
            <p className={styles.body}>
              Consent is captured with the policy version. You can request
              deletion, handled within 30 days. We notify the Nigeria Data
              Protection Commission of any breach within 72 hours.
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

export function TermsView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>Terms of Service</h1>
          <p className={styles.lead}>These terms govern your use of Kohorts.</p>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Eligibility</h2>
            <p className={styles.body}>
              You must be 18 or older to use Kohorts.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Consent</h2>
            <p className={styles.body}>
              At checkout and sign-up you confirm you are 18 or older and accept
              these terms and the Privacy Policy.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Payments</h2>
            <p className={styles.body}>
              Kohorts charges a 6.5% platform fee per sale, with VAT added on
              top as a separate line. Flutterwave processing fees also apply.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Refunds</h2>
            <p className={styles.body}>
              There are no refunds after payment, except as described in the
              Refund Policy.
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}

export function RefundView() {
  return (
    <section className={styles.section}>
      <PageContainer size="narrow">
        <div className={styles.stack}>
          <h1 className={styles.heading}>Refund Policy</h1>
          <p className={styles.lead}>
            There are no refunds after payment, except when a tutor cancels a
            cohort.
          </p>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Before the first class</h2>
            <p className={styles.body}>
              If a tutor cancels a cohort before the first class, every learner
              gets a full refund.
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>After the first class</h2>
            <p className={styles.body}>
              Each learner gets back price × (classes not held ÷ classes
              scheduled).
            </p>
          </div>
          <div className={styles.card}>
            <h2 className={styles.subheading}>Kohorts fee share</h2>
            <p className={styles.body}>
              Kohorts refunds its platform fee share in the same proportion as
              the learner refund.
            </p>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
