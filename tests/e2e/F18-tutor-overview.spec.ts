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
  "overview-screenshots"
);

let prisma: PrismaClient;
let testUserId = "";
let sessionToken = "";

test.describe("F18 Tutor Dashboard Overview", () => {
  test.beforeAll(async () => {
    const connectionString = process.env.DATABASE_URL;
    const secret = process.env.AUTH_SECRET;
    if (!connectionString || !secret) {
      throw new Error("DATABASE_URL and AUTH_SECRET must be set in .env.local");
    }

    const adapter = new PrismaPg({ connectionString });
    prisma = new PrismaClient({ adapter });

    const email = `e2e-overview-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.com`;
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
    test(`renders Overview sections cleanly at ${vp.name}`, async ({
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

      await page.goto("/dashboard", { waitUntil: "networkidle" });

      await expect(
        page.getByRole("heading", { name: /^Welcome /, level: 1 })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Alerts", level: 2 })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Next classes", level: 2 })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", {
          name: "Cohorts",
          level: 2,
        })
      ).toBeVisible();

      await expect(
        page.getByRole("link", { name: /Create cohort/i })
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "All cohorts" })
      ).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(hasHorizontalOverflow).toBe(false);

      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations).toEqual([]);

      if (vp.name === "1440x900" || vp.name === "390x844") {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `overview-${vp.name}.png`),
          fullPage: vp.name === "390x844",
        });
      }
    });
  }
});
