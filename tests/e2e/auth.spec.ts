import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

function makeFakeEmail(): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `tutor-${id}@example.com`;
}

test.describe("Scaffold auth page", () => {
  test("login shows the email step first with no step labels or helper text", async ({
    page,
  }) => {
    await page.goto("/auth");

    await expect(
      page.getByRole("heading", { level: 1, name: "Log in to Kohorts" })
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

    await expect(page.getByRole("button", { name: "Send code" })).toBeVisible();

    await expect(page.getByLabel("6-digit sign-in code")).toHaveCount(0);
    await expect(page.getByText("Step 1: Email")).toHaveCount(0);
    await expect(page.getByText("Step 2: 6-digit code")).toHaveCount(0);
    await expect(
      page.getByText(/We will send a 6-digit sign-in code/)
    ).toHaveCount(0);

    const hasHorizontalScroll = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasHorizontalScroll).toBe(false);

    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("login with an unknown email shows no-account and stays on the email step", async ({
    page,
  }) => {
    const email = makeFakeEmail();
    await page.goto("/auth");

    await page.getByLabel("Email address").fill(email);
    await page.getByRole("button", { name: "Send code" }).click();

    await expect(
      page.getByText("No account found for this email. Sign up first.")
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Enter your code" })
    ).toHaveCount(0);

    const hasHorizontalScroll = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasHorizontalScroll).toBe(false);

    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);
  });

  test("wrong code on signup shows an error and resend clears it", async ({
    page,
  }) => {
    const email = makeFakeEmail();
    await page.goto("/auth?mode=signup");

    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("I agree to the Terms and Privacy Policy").check();
    await page.getByRole("button", { name: "Create account" }).click();

    await page.getByLabel("6-digit sign-in code").fill("123456");
    await page.getByRole("button", { name: "Verify" }).click();

    await expect(page.getByText(/Incorrect code/)).toBeVisible();

    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);

    await page.getByRole("button", { name: "Resend code" }).click();
    await expect(page.getByText(/Incorrect code/)).toHaveCount(0);
    await expect(page.getByLabel("6-digit sign-in code")).toHaveValue("");
  });

  test("signup shows email and terms then flows to the code screen", async ({
    page,
  }) => {
    await page.goto("/auth?mode=signup");

    await expect(
      page.getByRole("heading", { level: 1, name: "Create your account" })
    ).toBeVisible();
    await expect(page.getByRole("banner")).toHaveCount(0);

    const emailInput = page.getByLabel("Email address");
    await expect(emailInput).toBeVisible();

    const consentBox = page.getByLabel(
      "I agree to the Terms and Privacy Policy"
    );
    await expect(consentBox).toBeVisible();
    await expect(page.getByText(/18 or older/i)).toHaveCount(0);

    const submitButton = page.getByRole("button", { name: "Create account" });
    await expect(submitButton).toBeVisible();
    await expect(page.getByLabel("6-digit sign-in code")).toHaveCount(0);

    const hasHorizontalScroll = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(hasHorizontalScroll).toBe(false);

    const axeResults = await new AxeBuilder({ page }).analyze();
    expect(axeResults.violations).toEqual([]);

    const email = makeFakeEmail();
    await emailInput.fill(email);
    await expect(submitButton).toBeDisabled();
    await consentBox.check();
    await expect(submitButton).toBeEnabled();
    await submitButton.click();

    await expect(
      page.getByRole("heading", { level: 1, name: "Enter your code" })
    ).toBeVisible();
    await expect(
      page.getByText(`We sent a 6-digit code to ${email}`)
    ).toBeVisible();
    await expect(page.getByText(/Expires in [45]:\d{2}\./)).toBeVisible();
    await expect(page.getByLabel("6-digit sign-in code")).toBeVisible();
    await expect(page.getByRole("button", { name: "Verify" })).toBeVisible();
  });

  test("footer link switches between login and signup", async ({ page }) => {
    await page.goto("/auth");
    await page.getByRole("link", { name: "Sign up" }).click();
    await expect(page).toHaveURL(/\/auth\?mode=signup$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Create your account" })
    ).toBeVisible();

    await page.getByRole("link", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/auth\?mode=login$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Log in to Kohorts" })
    ).toBeVisible();
  });
});
