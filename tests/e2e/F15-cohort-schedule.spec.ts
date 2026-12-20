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

let prisma: PrismaClient;
let ownerId = "";
let otherUserId = "";
let cohortId = "";
let ownerToken = "";
let otherToken = "";

test.describe("F15 CohortSchedule screen (Screen 20 / 20a)", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const owner = await prisma.user.create({
      data: { email: `e2e-sched-owner-${suffix}@example.com`, role: "TUTOR" },
    });
    const other = await prisma.user.create({
      data: { email: `e2e-sched-other-${suffix}@example.com`, role: "TUTOR" },
    });
    ownerId = owner.id;
    otherUserId = other.id;

    ownerToken = randomBytes(32).toString("base64url");
    otherToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await prisma.session.createMany({
      data: [
        {
          userId: owner.id,
          tokenHash: hashSessionToken(ownerToken, secret),
          expiresAt,
        },
        {
          userId: other.id,
          tokenHash: hashSessionToken(otherToken, secret),
          expiresAt,
        },
      ],
    });

    const now = Date.now();
    const day = 24 * 60 * 60 * 1000;
    const cohort = await prisma.cohort.create({
      data: {
        tutorId: owner.id,
        slug: `sched-cohort-${suffix}`,
        title: "UI/UX Bootcamp, Cohort 4",
        description: "Six-week live cohort",
        curriculumOutline: "Week 1 to 6",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date(now - 28 * day),
        endsAt: new Date(now + 14 * day),
        status: "CLOSED",
        defaultClassLink: "https://meet.google.com/abc-defg-hij",
        communityLink: "https://chat.whatsapp.com/sample",
      },
    });
    cohortId = cohort.id;

    await prisma.classSession.createMany({
      data: [
        {
          cohortId: cohort.id,
          title: "Week 1: Kickoff and research",
          startsAt: new Date(now - 21 * day),
          durationMinutes: 120,
          videoTool: "GOOGLE_MEET",
          driveFileId: "drive-e2e-1",
        },
        {
          cohortId: cohort.id,
          title: "Week 4: Flow review",
          startsAt: new Date(now - 3 * day),
          durationMinutes: 120,
          videoTool: "GOOGLE_MEET",
        },
        {
          cohortId: cohort.id,
          title: "Week 6: Usability testing",
          startsAt: new Date(now + 3 * day),
          durationMinutes: 120,
          videoTool: "GOOGLE_MEET",
        },
      ],
    });
  });

  test.afterAll(async () => {
    if (prisma && ownerId) {
      await prisma.cohort.deleteMany({ where: { tutorId: ownerId } });
      await prisma.session.deleteMany({
        where: { userId: { in: [ownerId, otherUserId] } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: [ownerId, otherUserId] } },
      });
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  for (const vp of VIEWPORTS) {
    test(`renders schedule, filters, and recording drawer cleanly at ${vp.name}`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await context.addCookies([
        { name: "session", value: ownerToken, url: "http://localhost:3100" },
      ]);

      await page.goto(`/dashboard/cohorts/${cohortId}`, {
        waitUntil: "networkidle",
      });

      await expect(
        page.getByRole("heading", {
          name: "UI/UX Bootcamp, Cohort 4",
          level: 1,
        })
      ).toBeVisible();
      await expect(page.getByText("1 recording needs you")).toBeVisible();
      await expect(
        page.getByText("Kickoff and research").filter({ visible: true })
      ).toBeVisible();
      await expect(
        page.getByText("Recordings stay in your Google Drive.")
      ).toHaveCount(0);
      await expect(
        page.getByText("learners who missed it cannot catch up yet")
      ).toHaveCount(0);

      const overflow = await page.evaluate(() => {
        const cw = document.documentElement.clientWidth;
        const sw = document.documentElement.scrollWidth;
        return sw > cw ? { cw, sw } : null;
      });
      expect(overflow).toBeNull();

      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations).toEqual([]);

      if (vp.width >= 1024) {
        await page.getByRole("tab", { name: /^Upcoming/ }).click();
      } else {
        await page.getByRole("button", { name: /^All/ }).click();
        await page.getByRole("option", { name: /^Upcoming/ }).click();
      }
      await expect(
        page.getByText("Usability testing").filter({ visible: true })
      ).toBeVisible();
      await expect(
        page.getByText("Kickoff and research").filter({ visible: true })
      ).toHaveCount(0);

      await page.getByRole("button", { name: "Attach recording" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      const axeDrawer = await new AxeBuilder({ page }).analyze();
      expect(axeDrawer.violations).toEqual([]);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).not.toBeVisible();
    });
  }

  test("denies access when a different tutor opens another tutor's cohort", async ({
    context,
    page,
  }) => {
    await context.addCookies([
      { name: "session", value: otherToken, url: "http://localhost:3100" },
    ]);
    await page.goto(`/dashboard/cohorts/${cohortId}`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByText("404")).toBeVisible();
    await expect(page.getByText("UI/UX Bootcamp, Cohort 4")).not.toBeVisible();
  });
});
