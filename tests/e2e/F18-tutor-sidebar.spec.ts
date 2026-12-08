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
  { name: "1440x900", width: 1440, height: 900, mode: "full" as const },
  { name: "1366x768", width: 1366, height: 768, mode: "full" as const },
  { name: "1280x720", width: 1280, height: 720, mode: "full" as const },
  { name: "1280x600", width: 1280, height: 600, mode: "full" as const },
  { name: "1100x700", width: 1100, height: 700, mode: "rail" as const },
  { name: "1024x768", width: 1024, height: 768, mode: "rail" as const },
  { name: "768x1024", width: 768, height: 1024, mode: "drawer" as const },
  { name: "390x844", width: 390, height: 844, mode: "drawer" as const },
];

const ALL_NAV_LABELS = [
  "Dashboard",
  "Cohorts",
  "Classes",
  "Submissions",
  "Announcements",
  "Certificates",
  "Learners",
  "Team",
  "Earnings",
  "Integrations",
  "Help",
];

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  "test-results",
  "sidebar-screenshots"
);

const SCREENSHOT_NAMES = new Set([
  "1440x900",
  "1366x768",
  "1280x600",
  "1100x700",
  "390x844",
]);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";

test.describe("F18 TutorSidebar responsive viewports", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-sidebar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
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
      await prisma.session.deleteMany({ where: { userId: testUserId } });
      await prisma.user.deleteMany({ where: { id: testUserId } });
    }
    if (prisma) {
      await prisma.$disconnect();
    }
  });

  for (const vp of VIEWPORTS) {
    test(`meets all sidebar rules at ${vp.name}`, async ({ context, page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await context.addCookies([
        {
          name: "session",
          value: sessionToken,
          url: "http://localhost:3100",
        },
      ]);

      await page.goto("/dashboard");
      await expect(
        page.getByRole("heading", { level: 1, name: "Dashboard" })
      ).toBeVisible();

      if (vp.mode === "drawer") {
        const menuBtn = page.getByRole("button", { name: "Open menu" });
        await expect(menuBtn).toBeVisible();
        await menuBtn.click();
      }

      const nav = page.getByRole("navigation", { name: "Main" });
      await expect(nav).toBeVisible();

      for (const label of ALL_NAV_LABELS) {
        const link = nav.getByRole("link", {
          name: new RegExp(`^${label}(\\b|\\s|$)`),
        });
        await link.focus();
        await expect(link).toBeFocused();
        await expect(link).toBeVisible();
        const box = await link.boundingBox();
        expect(box).not.toBeNull();
        expect((box?.width ?? 0) > 0 && (box?.height ?? 0) > 0).toBe(true);
      }

      const profileLink = nav.locator('a[href="/dashboard/profile"]');
      await expect(profileLink).toBeVisible();
      const profileBox = await profileLink.boundingBox();
      expect(profileBox).not.toBeNull();
      expect(
        (profileBox?.y ?? 0) + (profileBox?.height ?? 0)
      ).toBeLessThanOrEqual(vp.height + 1);

      const pageScrollY = await page.evaluate(() => window.scrollY);
      expect(pageScrollY).toBe(0);

      const hasHorizontalScroll = await page.evaluate(
        () => document.body.scrollWidth > window.innerWidth
      );
      expect(hasHorizontalScroll).toBe(false);

      const axeResults = await new AxeBuilder({ page }).analyze();
      expect(axeResults.violations).toEqual([]);

      if (SCREENSHOT_NAMES.has(vp.name)) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `sidebar-${vp.name}.png`),
        });
      }

      if (vp.name === "1100x700") {
        const cohortsLink = nav.getByRole("link", { name: /^Cohorts/ });
        await cohortsLink.focus();
        await expect(
          page.getByRole("tooltip", { name: "Cohorts" })
        ).toBeVisible();
      }

      if (vp.mode === "drawer") {
        const firstLink = nav.getByRole("link", { name: "Kohorts" });
        await firstLink.focus();
        await page.keyboard.press("Shift+Tab");
        await expect(profileLink).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(firstLink).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(
          page.getByRole("button", { name: "Open menu" })
        ).toBeFocused();
      }
    });
  }
});
