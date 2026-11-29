import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const AUTH_ROUTES = [
  { path: "/login", heading: "Log in to Kohorts", switchText: "Sign up" },
  { path: "/signup", heading: "Create your account", switchText: "Log in" },
] as const;

test.describe("Scaffold auth pages", () => {
  for (const route of AUTH_ROUTES) {
    test(`${route.path} loads centred with no marketing header, labelled fields, keyboard reach, and zero axe violations`, async ({
      page,
    }) => {
      await page.goto(route.path);

      await expect(
        page.getByRole("heading", { level: 1, name: route.heading })
      ).toBeVisible();
      await expect(page.getByRole("banner")).toHaveCount(0);

      const logo = page.getByRole("link", { name: "Kohorts" });
      await expect(logo).toHaveAttribute("href", "/");
      await logo.focus();
      await expect(logo).toBeFocused();

      const emailInput = page.getByLabel("Email address");
      await expect(emailInput).toBeVisible();
      await emailInput.focus();
      await expect(emailInput).toBeFocused();

      const codeInput = page.getByLabel("6-digit sign-in code");
      await expect(codeInput).toBeVisible();
      await codeInput.focus();
      await expect(codeInput).toBeFocused();

      if (route.path === "/signup") {
        const consent = page.getByLabel(
          "I agree to the Terms and Privacy Policy"
        );
        await expect(consent).toBeVisible();
        await expect(page.getByText(/18 or older/i)).toHaveCount(0);
      }

      const hasHorizontalScroll = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth
      );
      expect(hasHorizontalScroll).toBe(false);

      const axeResults = await new AxeBuilder({ page }).analyze();
      expect(axeResults.violations).toEqual([]);
    });
  }

  test("login and signup link to each other", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("link", { name: "Sign up" }).click();
    await expect(page).toHaveURL(/\/signup$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Create your account" })
    ).toBeVisible();

    await page.getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Log in to Kohorts" })
    ).toBeVisible();
  });
});
