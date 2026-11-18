import { expect, test } from "@playwright/test";
import { ROUTES, trackErrors } from "./helpers";

test.describe("every page", () => {
  for (const route of ROUTES) {
    test(`${route} loads with no errors, one h1 and a title`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(route, { waitUntil: "load" });
      expect(res?.status(), "HTTP status").toBe(200);
      await page.waitForLoadState("networkidle").catch(() => {});

      // One visible h1 (the page's name) and a page title (WCAG 2.4.2, 1.3.1).
      await expect(page.locator("h1:visible")).toHaveCount(1);
      expect((await page.title()).trim()).not.toBe("");

      expect(errors, errors.join("\n")).toEqual([]);
    });
  }

  test("an unknown address shows the designed 404 page", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page Not Found" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Back to Home" })).toHaveAttribute("href", "/");
  });
});
