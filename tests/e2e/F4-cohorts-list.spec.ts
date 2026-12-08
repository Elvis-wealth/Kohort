import { randomBytes } from "node:crypto";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { hashSessionToken } from "../../src/lib/auth/session-store";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const VIEWPORTS = [
  { name: "1440x900", width: 1440, height: 900 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
  { name: "360x800", width: 360, height: 800 },
];

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  "test-results",
  "cohorts-screenshots"
);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";

test.describe("F4 Cohorts list screen and live dashboard data", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-cohorts-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
    const user = await prisma.user.create({
      data: { email, role: "TUTOR" },
    });
    testUserId = user.id;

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

    const c1 = await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "ui-ux-bootcamp-cohort-4",
        title: "UI/UX Bootcamp, Cohort 4",
        description: "Six-week live cohort",
        curriculumOutline: "Week 1 to 6",
        priceKobo: 15_000_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date(now - 28 * day),
        endsAt: new Date(now + 14 * day),
        status: "CLOSED",
      },
    });

    await prisma.classSession.create({
      data: {
        cohortId: c1.id,
        title: "Week 6: Usability testing",
        startsAt: new Date(now + 2 * day),
        durationMinutes: 120,
        videoTool: "GOOGLE_MEET",
      },
    });

    await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "product-design-cohort-2",
        title: "Product Design, Cohort 2",
        description: "Ten-week product design cohort",
        curriculumOutline: "Week 1 to 10",
        priceKobo: 20_000_000,
        capacity: 40,
        paidSeatsCount: 41,
        startsAt: new Date(now - 10 * day),
        endsAt: new Date(now + 60 * day),
        status: "OPEN",
      },
    });

    await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "ui-ux-bootcamp-cohort-5",
        title: "UI/UX Bootcamp, Cohort 5",
        description: "Upcoming cohort draft",
        curriculumOutline: "Draft outline",
        priceKobo: 15_000_000,
        capacity: 100,
        paidSeatsCount: 0,
        startsAt: new Date(now + 35 * day),
        endsAt: new Date(now + 77 * day),
        status: "DRAFT",
      },
    });
  });

  test.afterAll(async () => {
    if (prisma && testUserId) {
      await prisma.cohort.deleteMany({ where: { tutorId: testUserId } });
      await prisma.session.deleteMany({ where: { userId: testUserId } });
      await prisma.user.deleteMany({ where: { id: testUserId } });
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  for (const vp of VIEWPORTS) {
    test(`renders live Cohorts list and filters cleanly at ${vp.name}`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await context.addCookies([
        {
          name: "session",
          value: sessionToken,
          url: "http://localhost:3100",
        },
      ]);

      await page.goto("/dashboard/cohorts", { waitUntil: "networkidle" });

      await expect(
        page.getByRole("heading", { name: "Cohorts", level: 1 })
      ).toBeVisible();
      await expect(page.getByText("UI/UX Bootcamp, Cohort 4")).toBeVisible();
      await expect(page.getByText("Product Design, Cohort 2")).toBeVisible();
      await expect(page.getByText("UI/UX Bootcamp, Cohort 5")).toBeVisible();

      const overflow = await page.evaluate(() => {
        const cw = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        if (sw <= cw) return null;
        const culprits = Array.from(document.querySelectorAll("*"))
          .filter((el) => el.getBoundingClientRect().right > cw + 1)
          .slice(0, 5)
          .map(
            (el) =>
              `${el.tagName}.${el.className} (right=${Math.round(el.getBoundingClientRect().right)}, w=${Math.round(el.getBoundingClientRect().width)})`
          );
        return { cw, sw, culprits };
      });
      expect(overflow).toBeNull();

      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations).toEqual([]);

      if (vp.name === "1440x900" || vp.name === "390x844") {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `cohorts-${vp.name}.png`),
          fullPage: vp.name === "390x844",
        });
      }

      // Verify tab filter interaction
      await page.getByRole("tab", { name: /^Draft/ }).click();
      await expect(page.getByText("UI/UX Bootcamp, Cohort 5")).toBeVisible();
      await expect(
        page.getByText("UI/UX Bootcamp, Cohort 4")
      ).not.toBeVisible();
    });
  }
});
