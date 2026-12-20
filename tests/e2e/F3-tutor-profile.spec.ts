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
let tutorId = "";
let sessionToken = "";

test.describe("F3 TutorProfile and Integrations drawer (Screens 30 & 31)", () => {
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
        email: `e2e-profile-${suffix}@example.com`,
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
    await prisma.cohort.create({
      data: {
        tutorId: user.id,
        slug: `profile-cohort-${suffix}`,
        title: "UI/UX Bootcamp, Cohort 4",
        description: "Six-week live cohort",
        curriculumOutline: "Week 1: Research",
        price: 150_000,
        capacity: 100,
        paidSeatsCount: 85,
        startsAt: new Date(now - 7 * day),
        endsAt: new Date(now + 28 * day),
        status: "CLOSED",
        defaultClassLink: "https://meet.google.com/abc-defg-hij",
        communityLink: "https://chat.whatsapp.com/sample",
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

  for (const vp of VIEWPORTS) {
    test(`renders settings cleanly without sidebar Integrations link at ${vp.name}`, async ({
      context,
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await context.addCookies([
        { name: "session", value: sessionToken, url: "http://localhost:3100" },
      ]);

      await page.goto("/dashboard/profile", { waitUntil: "networkidle" });

      await expect(
        page.getByRole("heading", { name: "Profile and settings", level: 1 })
      ).toBeVisible();

      // Sidebar no longer shows Integrations link
      const nav = page.getByRole("navigation", { name: "Main" });
      await expect(
        nav.getByRole("link", { name: /^Integrations/ })
      ).toHaveCount(0);

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(overflow).toBe(false);

      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations).toEqual([]);
    });
  }

  test("saves profile name and opens/closes Integrations drawer", async ({
    context,
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await context.addCookies([
      { name: "session", value: sessionToken, url: "http://localhost:3100" },
    ]);

    await page.goto("/dashboard/profile", { waitUntil: "networkidle" });

    // Save updated name
    await page.getByLabel("Name shown to learners").fill("Tobi A. Adeyemi");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Profile saved.")).toBeVisible();

    const updated = await prisma.user.findUnique({
      where: { id: tutorId },
      select: { name: true },
    });
    expect(updated?.name).toBe("Tobi A. Adeyemi");

    // Open Connected apps / Integrations drawer
    await page.getByRole("link", { name: "Manage" }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: "Integrations", level: 2 })
    ).toBeVisible();
    await expect(dialog.getByText("UI/UX Bootcamp, Cohort 4")).toBeVisible();
    await expect(dialog.getByText("Class: Google Meet")).toBeVisible();
    await expect(dialog.getByText("Community: WhatsApp")).toBeVisible();

    const axeDrawer = await new AxeBuilder({ page }).analyze();
    expect(axeDrawer.violations).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
  });
});
