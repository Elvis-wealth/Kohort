import { randomBytes } from "node:crypto";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import dotenv from "dotenv";
import { hashSessionToken } from "../../src/lib/auth/session-store";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  "test-results",
  "class-editor-screenshots"
);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";
let cohortId = "";

test.describe("F15/F17 ClassEditor create, edit, and delete flow", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-class-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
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
    const cohort = await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "ui-ux-bootcamp-cohort-4",
        title: "UI/UX Bootcamp, Cohort 4",
        description: "Six-week live cohort",
        curriculumOutline: "Week 1 to 6",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date(now - 7 * day),
        endsAt: new Date(now + 35 * day),
        status: "OPEN",
        defaultClassLink: "https://meet.google.com/kqv-wnra-tbe",
      },
    });
    cohortId = cohort.id;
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

  test("creates a class in WAT, shows it on /dashboard, and soft-deletes it", async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto(`/dashboard/cohorts/${cohortId}/classes/new`, {
      waitUntil: "networkidle",
    });

    await expect(
      page.getByRole("heading", { name: "Add class", level: 1 })
    ).toBeVisible();

    // Validation blocks missing required fields
    await page.getByRole("button", { name: "Save class" }).click();
    await expect(page.getByText("Class title is required")).toBeVisible();
    await expect(page.getByText("Date is required")).toBeVisible();

    // Fill valid class 5 days from now at 19:00 WAT (18:00 UTC)
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    await page.getByLabel("Class title").fill("Week 6: Usability testing");
    await page.getByLabel("Date").fill(futureDate);
    await page.getByLabel("Starts (WAT)").fill("19:00");
    await page.getByLabel("Length").selectOption("120");
    await page.getByRole("button", { name: "Save class" }).click();

    await page.waitForURL(
      new RegExp(`/dashboard/cohorts/${cohortId}/classes/[^/]+$`)
    );
    await expect(
      page.getByRole("heading", { name: "Edit class", level: 1 })
    ).toBeVisible();

    const axeDesktop = await new AxeBuilder({ page }).analyze();
    expect(axeDesktop.violations).toEqual([]);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "class-editor-1440x900.png"),
      fullPage: true,
    });

    // Mobile check
    await page.setViewportSize({ width: 390, height: 844 });
    const hasOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "class-editor-390x844.png"),
      fullPage: true,
    });

    // Verify class appears on /dashboard in WAT
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    await expect(page.getByText("Week 6: Usability testing")).toBeVisible();
    await expect(page.getByText(/7:00 PM to 9:00 PM/)).toBeVisible();

    // Delete class soft-cancels it (E8)
    await page.goBack({ waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Delete class" }).click();
    await page.waitForURL(new RegExp(`/dashboard/cohorts/${cohortId}/edit$`));

    const remaining = await prisma.classSession.count({
      where: { cohortId, cancelledAt: null },
    });
    expect(remaining).toBe(0);
  });
});
