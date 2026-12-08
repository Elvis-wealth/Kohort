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
  "cancel-cohort-screenshots"
);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";
let draftCohortId = "";
let runningCohortId = "";

test.describe("F44 Cancel cohort & Delete draft UI", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-cancel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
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

    const draft = await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "draft-cohort-delete-ui",
        title: "UI/UX Bootcamp, Cohort 5",
        description: "Draft cohort",
        curriculumOutline: "Week 1 to 6",
        priceKobo: 15_000_000,
        capacity: 100,
        paidSeatsCount: 0,
        startsAt: new Date(now + 30 * day),
        endsAt: new Date(now + 72 * day),
        status: "DRAFT",
      },
    });
    draftCohortId = draft.id;

    const running = await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: "running-cohort-cancel-ui",
        title: "UI/UX Bootcamp, Cohort 4",
        description: "Running cohort",
        curriculumOutline: "Week 1 to 6",
        priceKobo: 15_000_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date(now - 30 * day),
        endsAt: new Date(now + 14 * day),
        status: "CLOSED",
      },
    });
    runningCohortId = running.id;

    // 10 held classes in the past + 2 upcoming classes = 10 of 12 held
    const sessions = [
      ...Array.from({ length: 10 }, (_, i) => ({
        cohortId: running.id,
        title: `Past class ${i + 1}`,
        startsAt: new Date(now - (12 - i) * day),
        durationMinutes: 90,
        videoTool: "GOOGLE_MEET" as const,
      })),
      ...Array.from({ length: 2 }, (_, i) => ({
        cohortId: running.id,
        title: `Upcoming class ${i + 1}`,
        startsAt: new Date(now + (i + 2) * day),
        durationMinutes: 90,
        videoTool: "GOOGLE_MEET" as const,
      })),
    ];
    await prisma.classSession.createMany({ data: sessions });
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

  test("shows Delete draft at bottom of draft edit page and opens confirmation dialog", async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto(`/dashboard/cohorts/${draftCohortId}/edit`, {
      waitUntil: "networkidle",
    });

    const deleteBtn = page.getByRole("button", { name: "Delete draft" });
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();

    const dialog = page.getByRole("dialog", {
      name: "Delete UI/UX Bootcamp, Cohort 5?",
    });
    await expect(dialog).toBeVisible();

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();

    // Confirm deletion actually removes the draft from DB and redirects
    await deleteBtn.click();
    await page
      .getByRole("dialog", { name: "Delete UI/UX Bootcamp, Cohort 5?" })
      .getByRole("button", { name: "Delete draft" })
      .click();
    await page.waitForURL(/\/dashboard\/cohorts$/);

    const deleted = await prisma.cohort.findUnique({
      where: { id: draftCohortId },
    });
    expect(deleted).toBeNull();
  });

  test("shows Cancel cohort at bottom of active cohort and renders Screen 44 refund dialog", async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto(`/dashboard/cohorts/${runningCohortId}/edit`, {
      waitUntil: "networkidle",
    });

    const cancelBtn = page.getByRole("button", { name: "Cancel cohort" });
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();

    const dialog = page.getByRole("dialog", {
      name: "Cancel UI/UX Bootcamp, Cohort 4?",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("₦25,000")).toBeVisible();
    await expect(dialog.getByText("₦2,125,000")).toBeVisible();
    await expect(dialog.getByText("₦138,125")).toBeVisible();
    await expect(dialog.getByText("₦1,986,875")).toBeVisible();

    const confirmBtn = dialog.getByRole("button", {
      name: "Cancel and refund",
    });
    await expect(confirmBtn).toBeDisabled();

    const axeDesktop = await new AxeBuilder({ page }).analyze();
    expect(axeDesktop.violations).toEqual([]);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "cancel-cohort-1440x900.png"),
    });

    await page.setViewportSize({ width: 390, height: 844 });
    const hasOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "cancel-cohort-390x844.png"),
    });

    await dialog.getByLabel("I understand this cannot be undone").check();
    await expect(confirmBtn).toBeEnabled();
    await confirmBtn.click();
    await page.waitForURL(/\/dashboard\/cohorts$/);

    const updated = await prisma.cohort.findUnique({
      where: { id: runningCohortId },
      select: { status: true },
    });
    expect(updated?.status).toBe("CANCELLED");
  });
});
