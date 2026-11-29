import { test, expect } from "@playwright/test";

async function assertNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  expect(overflow).toBe(false);
}

test.describe("Mandi Nyay Mobile Smoke Tests", () => {
  test("Welcome -> Language Switch -> Home -> Live Voice sample extraction", async ({
    page,
  }) => {
    await page.goto("/");
    await assertNoHorizontalOverflow(page);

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

    // Navigate to Live Voice and test one-tap sample phrase extraction
    await page.getByRole("link", { name: /Start Voice Hisaab/i }).click();
    await expect(page).toHaveURL(/\/voice$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByText("Mic activates only when you tap Start")
    ).toBeVisible();
    await page
      .getByRole("button", { name: /25 quintals of wheat/i })
      .click();
    await expect(
      page.getByText("Captured Details (Ready to Check)")
    ).toBeVisible();
  });

  test("Review -> 25 Quintal Wheat Demo -> Reconcile -> Share -> History -> Receipt -> Profile", async ({
    page,
  }) => {
    // Switch to English first
    await page.goto("/");
    await page.getByRole("button", { name: /English/i }).click();

    await page.goto("/review");
    await assertNoHorizontalOverflow(page);

    await page
      .getByRole("button", { name: /Fill 25 Quintal Wheat Example/i })
      .click();
    await page
      .getByRole("button", { name: /Calculate Exact Hisaab/i })
      .click();

    await expect(page).toHaveURL(/\/reconcile$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByRole("heading", { name: "Unexplained Shortfall" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Listen to Hisaab/i })
    ).toBeVisible();
    await expect(page.getByText("₹60,000.00")).toBeVisible();
    await expect(page.getByText("₹55,600.00")).toBeVisible();
    await expect(page.getByText("₹2,600.00")).toBeVisible();

    // Save to History and verify Share
    await page.getByRole("button", { name: /Save Record/i }).click();
    await page.getByRole("link", { name: /Download PDF \/ Share/i }).click();
    await expect(page).toHaveURL(/\/share$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByRole("button", { name: /Download PDF Hisaab Report/i })
    ).toBeVisible();

    // Verify History
    await page.goto("/history");
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText(/Wheat/i).first()).toBeVisible();

    // Verify Receipt Demo
    await page.goto("/receipt");
    await assertNoHorizontalOverflow(page);
    await page.getByRole("button", { name: /Try Demo Mandi Receipt/i }).click();
    await expect(page.getByText("Detected Receipt Details")).toBeVisible();

    // Verify Profile
    await page.goto("/profile");
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText("Access Mode")).toBeVisible();
  });
});
