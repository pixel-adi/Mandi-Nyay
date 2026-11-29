import { test, expect } from "@playwright/test";

async function assertNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  expect(overflow).toBe(false);
}

test.describe("Mandi Nyay Mobile Smoke Tests", () => {
  test("Welcome -> Language Switch -> Home -> Live Voice without horizontal overflow", async ({
    page,
  }) => {
    await page.goto("/");
    await assertNoHorizontalOverflow(page);

    // Default Hindi brand name
    await expect(page.getByText("मंडी न्याय")).toBeVisible();

    // Switch to Marathi
    await page.getByRole("button", { name: /मराठी/i }).click();
    await expect(page.getByText("तुमची भाषा निवडा")).toBeVisible();

    // Switch to English
    await page.getByRole("button", { name: /English/i }).click();
    await expect(page.getByText("Choose your language")).toBeVisible();

    // Continue to Farmer Home
    await page.getByRole("button", { name: /Continue/i }).click();
    await expect(page).toHaveURL(/\/home$/);
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText("Start Voice Hisaab")).toBeVisible();

    // Navigate to Live Voice
    await page.getByRole("link", { name: /Start Voice Hisaab/i }).click();
    await expect(page).toHaveURL(/\/voice$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByText("Mic activates only when you tap Start")
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Start Talking/i }).first()
    ).toBeVisible();
  });

  test("Review -> 25 Quintal Wheat Demo -> Authoritative Reconciliation Result", async ({
    page,
  }) => {
    await page.goto("/review");
    await assertNoHorizontalOverflow(page);

    await page
      .getByRole("button", { name: /Load 25 Quintal Wheat Demo Case/i })
      .click();
    await page
      .getByRole("button", { name: /Confirm & Calculate Hisaab/i })
      .click();

    await expect(page).toHaveURL(/\/reconcile$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByRole("heading", { name: "Unexplained Shortfall" })
    ).toBeVisible();
    await expect(page.getByText("₹60,000.00")).toBeVisible();
    await expect(page.getByText("₹55,600.00")).toBeVisible();
    await expect(page.getByText("₹2,600.00")).toBeVisible();
  });
});
