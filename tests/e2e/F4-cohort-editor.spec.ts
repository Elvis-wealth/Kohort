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
  "cohort-editor-screenshots"
);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";

test.describe("F4 CohortEditor create and edit flow", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-editor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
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

  test("blocks missing required fields, saves draft, and shows draft in dashboard", async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto("/dashboard/cohorts/new", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: "Create cohort", level: 1 })
    ).toBeVisible();

    const axeNew = await new AxeBuilder({ page }).analyze();
    expect(axeNew.violations).toEqual([]);

    // Submitting empty form blocks saving and names missing fields
    await page.getByRole("button", { name: "Save draft" }).click();
    await expect(page.getByText("Cohort title is required")).toBeVisible();
    await expect(page.getByText("Description is required")).toBeVisible();

    // Fill all required fields and save draft
    await page.getByLabel("Title").fill("UI/UX Bootcamp, Cohort 5");
    await page
      .getByLabel("Description")
      .fill("A 6-week, live UI/UX bootcamp for beginners.");
    await page
      .getByLabel("Curriculum outline")
      .fill("Week 1: Research · Week 2: Wireframes");
    await page.getByLabel("Price (₦)").fill("150,000");
    await page.getByLabel("Capacity").fill("100");
    await page.getByLabel("Starts").fill("2027-01-12");
    await page.getByLabel("Ends").fill("2027-02-20");
    await page
      .getByLabel("Default class link")
      .fill("https://meet.google.com/kqv-wnra-tbe");

    await page.getByRole("button", { name: "Save draft" }).click();
    await page.waitForURL(/\/dashboard\/cohorts\/[^/]+\/edit$/);

    await expect(
      page.getByRole("heading", { name: "Edit cohort", level: 1 })
    ).toBeVisible();

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "cohort-editor-1440x900.png"),
      fullPage: true,
    });

    // Verify saved draft appears in tutor dashboard
    await page.goto("/dashboard", { waitUntil: "networkidle" });
    await expect(page.getByText("UI/UX Bootcamp, Cohort 5")).toBeVisible();

    // Check mobile 390x844 on edit page
    await page.goBack({ waitUntil: "networkidle" });
    await page.setViewportSize({ width: 390, height: 844 });
    const hasOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);

    const axeMobile = await new AxeBuilder({ page }).analyze();
    expect(axeMobile.violations).toEqual([]);

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "cohort-editor-390x844.png"),
      fullPage: true,
    });
  });
});
