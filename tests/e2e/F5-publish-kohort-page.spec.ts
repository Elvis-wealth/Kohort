import { randomBytes } from "node:crypto";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { hashSessionToken } from "../../src/lib/auth/session-store";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

let prisma: PrismaClient;
let tutorId = "";
let sessionToken = "";
let cohortId = "";

test.describe("F5/F6 Publish Kohort Page and Close/Reopen enrolment", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const user = await prisma.user.create({
      data: {
        email: `e2e-pub-${suffix}@example.com`,
        name: "Tobi Adeyemi",
        role: "TUTOR",
      },
    });
    tutorId = user.id;

    sessionToken = randomBytes(32).toString("base64url");
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: hashSessionToken(sessionToken, secret),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const cohort = await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: `ui-ux-cohort-${suffix}`,
        title: "UI/UX Bootcamp, Cohort 5",
        description:
          "Learn UI/UX from scratch in 6 live weeks and finish with a real case study.",
        curriculumOutline:
          "Week 1: Research\nWeek 2: Personas\nWeek 3: Wireframes",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 0,
        startsAt: new Date(now + 20 * day),
        endsAt: new Date(now + 62 * day),
        status: "DRAFT",
      },
    });
    cohortId = cohort.id;

    await prisma.classSession.create({
      data: {
        cohortId: cohort.id,
        title: "Week 1: Kickoff",
        startsAt: new Date(now + 20 * day),
        durationMinutes: 120,
        videoTool: "GOOGLE_MEET",
      },
    });
  });

  test.afterAll(async () => {
    if (prisma && tutorId) {
      await prisma.cohort.deleteMany({ where: { tutorId } });
      await prisma.session.deleteMany({ where: { userId: tutorId } });
      await prisma.user.deleteMany({ where: { id: tutorId } });
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  test("publishes a draft cohort, renders public Kohort Page at 1440px and 360px, and closes/reopens enrolment", async ({
    browser,
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto(`/dashboard/cohorts/${cohortId}/edit`, {
      waitUntil: "networkidle",
    });

    const publishBtn = page.getByRole("button", { name: "Publish" });
    await expect(publishBtn).toBeEnabled();
    await publishBtn.click();

    await expect(page.getByText("Cohort published.")).toBeVisible();
    const viewLink = page.getByRole("link", { name: "View Kohort Page" });
    await expect(viewLink).toBeVisible();
    const publicPath = await viewLink.getAttribute("href");
    expect(publicPath).toMatch(/^\/[^/]+\/ui-ux-cohort-/);

    // Public visitor (no cookies) opens Kohort Page at 1440px and 360px
    const publicContext = await browser.newContext();
    const publicPage = await publicContext.newPage();

    for (const vp of [
      { width: 1440, height: 900 },
      { width: 360, height: 800 },
    ]) {
      await publicPage.setViewportSize(vp);
      await publicPage.goto(publicPath!, { waitUntil: "networkidle" });

      await expect(
        publicPage
          .getByRole("heading", { name: "UI/UX Bootcamp, Cohort 5", level: 1 })
          .filter({ visible: true })
      ).toBeVisible();
      await expect(
        publicPage.getByText("₦150,000").filter({ visible: true }).first()
      ).toBeVisible();
      await expect(
        publicPage
          .getByText("No refunds after payment, except if the tutor cancels.")
          .filter({ visible: true })
      ).toBeVisible();

      const ogTitle = await publicPage
        .locator('meta[property="og:title"]')
        .getAttribute("content");
      expect(ogTitle).toContain("UI/UX Bootcamp, Cohort 5");
      expect(ogTitle).toContain("₦150,000");

      const overflow = await publicPage.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);

      const axe = await new AxeBuilder({ page: publicPage }).analyze();
      expect(axe.violations).toEqual([]);
    }

    // Tutor closes enrolment (F6)
    await page.getByRole("button", { name: "Close enrolment" }).click();
    await expect(page.getByText("Enrolment closed.")).toBeVisible();

    await publicPage.setViewportSize({ width: 390, height: 844 });
    await publicPage.goto(publicPath!, { waitUntil: "networkidle" });
    await expect(
      publicPage.getByRole("heading", { name: "Enrolment has closed" })
    ).toBeVisible();

    // Tutor reopens enrolment
    await page.getByRole("button", { name: "Reopen enrolment" }).click();
    await expect(page.getByText("Enrolment reopened.")).toBeVisible();

    await publicPage.goto(publicPath!, { waitUntil: "networkidle" });
    await expect(
      publicPage
        .getByRole("heading", { name: "UI/UX Bootcamp, Cohort 5", level: 1 })
        .filter({ visible: true })
    ).toBeVisible();

    await publicContext.close();
  });
});
