import { expect, test } from "@playwright/test";

test.describe("F12 Dashboard access protection", () => {
  test("unauthenticated direct visit to /dashboard redirects to /auth?mode=login", async ({
    page,
  }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/auth\?mode=login$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Log in to Kohorts" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Dashboard" })
    ).toHaveCount(0);
  });

  test("forged session cookie on /dashboard is rejected and redirects to /auth?mode=login", async ({
    context,
    page,
  }) => {
    await context.addCookies([
      {
        name: "session",
        value: "forged-invalid-session-token",
        url: "http://localhost:3100",
      },
    ]);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/auth\?mode=login$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Dashboard" })
    ).toHaveCount(0);
  });
});
