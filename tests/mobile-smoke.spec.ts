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

    // Wait for 3.6s auto-advancing splash & React hydration
    await page.waitForTimeout(3800);
    await expect(page.locator("h1")).toContainText("बोलकर अपनी फसल का सही हिसाब जानें", {
      timeout: 7000,
    });

    // Switch to Kannada
    await page.getByRole("button", { name: /ಕನ್ನಡ/i }).click();
    await expect(page.getByText("ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ")).toBeVisible();

    // Switch to Tamil
    await page.getByRole("button", { name: /தமிழ்/i }).click();
    await expect(page.getByText("உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்")).toBeVisible();

    // Switch to Marathi
    await page.getByRole("button", { name: /मराठी/i }).click();
    await expect(page.getByText("तुमची भाषा निवडा")).toBeVisible();

    // Switch to English
    await page.getByRole("button", { name: /English/i }).click();
    await expect(page.getByText("Choose your language")).toBeVisible();

    // Continue to Farmer Home
    await page.getByRole("button", { name: /Get Started/i }).click();
    await expect(page).toHaveURL(/\/home$/);
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText("Start Voice Hisaab")).toBeVisible();

    // Test Integrated Quick Calculator in top bar
    await page.getByRole("button", { name: "Open Calculator" }).click();
    await page.getByRole("button", { name: "2", exact: true }).click();
    await page.getByRole("button", { name: "5", exact: true }).click();
    await page.getByRole("button", { name: "×", exact: true }).click();
    await page.getByRole("button", { name: "1", exact: true }).click();
    await page.getByRole("button", { name: "0", exact: true }).click();
    await page.getByRole("button", { name: "=", exact: true }).click();
    await expect(page.getByTestId("calc-display")).toHaveText("250");
    await page.getByRole("button", { name: "Close calculator" }).click();

    // Navigate to Live Voice and test one-tap sample phrase + 1-tap Calculate & Save
    await page.getByRole("link", { name: /Start Voice Hisaab/i }).first().click();
    await expect(page).toHaveURL(/\/voice(\?autostart=1)?$/);
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByText("Mic activates only when you tap Start")
    ).toBeVisible();
    await page
      .getByRole("button", { name: /25 quintals of wheat/i })
      .click();
    await page.getByRole("button", { name: /Details/i }).click();
    await expect(
      page.getByRole("heading", { name: "Captured Details" })
    ).toBeVisible();
    await expect(page.getByText("Heard").first()).toBeVisible();
    await page
      .getByRole("dialog", { name: "Captured Details" })
      .getByRole("button", { name: /Calculate & Save Receipt/i })
      .click();
    await expect(page).toHaveURL(/\/reconcile$/);
    await expect(page.getByText("#MN-").first()).toBeVisible();

    // Check Live Mandi Rates page
    await page.goto("/rates");
    await assertNoHorizontalOverflow(page);
    await expect(
      page.getByRole("heading", { name: /Today's Mandi Rates|आज के मंडी भाव/i })
    ).toBeVisible();
  });

  test("Review -> 25 Quintal Wheat Demo -> Reconcile -> Share -> History -> Receipt -> Profile", async ({
    page,
  }) => {
    // Switch to English first (wait for 3.6s splash reveal)
    await page.goto("/");
    await expect(page.getByRole("button", { name: /English/i })).toBeVisible({
      timeout: 7000,
    });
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

    // Verify History & Filter Chips
    await page.goto("/history");
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText(/Wheat/i).first()).toBeVisible();
    await page.getByRole("button", { name: "Shortfall", exact: true }).click();
    await expect(page.getByText(/Wheat/i).first()).toBeVisible();
    await page.getByRole("button", { name: "Matched", exact: true }).click();
    await expect(page.getByText("No saved crop sales yet")).toBeVisible();

    // Verify Receipt Demo (also confirms full state sync: Farmer 25 vs Receipt 24 Conflict)
    await page.goto("/receipt");
    await assertNoHorizontalOverflow(page);
    await page.getByRole("button", { name: /Try Demo Mandi Receipt/i }).click();
    await expect(page.getByText("Detected Receipt Details")).toBeVisible();
    await expect(page.getByText("Conflict").first()).toBeVisible();

    // Verify Profile
    await page.goto("/profile");
    await assertNoHorizontalOverflow(page);
    await expect(page.getByText("Access Mode")).toBeVisible();
  });

  test("Offline Mode (Airplane Mode) -> /voice calculates exact hisaab locally", async ({
    page,
    context,
  }) => {
    await page.goto("/voice");
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);

    const input = page.getByPlaceholder(/Type or use keyboard mic|यहाँ बोलकर|येथे टाइप/i);
    await expect(input).toBeVisible();
    await input.fill("25 quintal wheat at 2400, 100 kg kadta, 2000 transport, received 53000");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("₹55,600").first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("₹2,600").first()).toBeVisible({ timeout: 5000 });
    await context.setOffline(false);
  });
});
