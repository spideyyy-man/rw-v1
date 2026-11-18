import { expect, test } from "@playwright/test";
import { LAPTOP, PHONE, openPage } from "./helpers";

test.describe("phone (360×740)", () => {
  test.use({ viewport: PHONE, hasTouch: true });

  test("the quick-action bar sits at the bottom with Call, WhatsApp, Directions and Enquire", async ({ page }) => {
    await openPage(page, "/about");
    const bar = page.getByRole("navigation", { name: "Quick actions" });
    await expect(bar).toBeVisible();

    const box = await bar.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.y + box!.height)).toBe(PHONE.height);
    expect(box!.width).toBe(PHONE.width);

    const links = bar.getByRole("link");
    await expect(links).toHaveText(["Call", "WhatsApp", "Directions", "Enquire"]);
    await expect(links.nth(0)).toHaveAttribute("href", "tel:+917708050500");
    await expect(links.nth(1)).toHaveAttribute("href", /^https:\/\/wa\.me\/917708050500\?text=/);
    await expect(links.nth(2)).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=/);
    await expect(links.nth(3)).toHaveAttribute("href", "/admissions#enquiry");

    // The bar never covers the page's last words: the body is padded by its height.
    const pad = await page.evaluate(() => parseFloat(getComputedStyle(document.body).paddingBottom));
    expect(pad).toBeGreaterThanOrEqual(box!.height - 1);
  });

  test("the bar steps aside while a form field has focus", async ({ page }) => {
    await openPage(page, "/admissions#enquiry");
    const bar = page.getByRole("navigation", { name: "Quick actions" });
    await expect(bar).toBeVisible();
    await page.getByLabel("Your name").focus();
    await expect(bar).toBeHidden();
    await page.getByLabel("Your name").blur();
    await expect(bar).toBeVisible();
  });

  test("the menu opens as a dialog, keeps focus inside and returns it on Escape", async ({ page }) => {
    await openPage(page, "/");
    const trigger = page.getByRole("button", { name: "Menu" });
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    // A section opens its sub-links.
    const more = dialog.getByRole("button", { name: "About Us: more links" });
    await more.click();
    await expect(more).toHaveAttribute("aria-expanded", "true");
    await expect(dialog.getByRole("link", { name: "Principal's Message" })).toBeVisible();
    await more.click();
    await expect(dialog.getByRole("link", { name: "Principal's Message" })).toBeHidden();

    // The drawer has slid fully into view.
    await expect
      .poll(async () => (await dialog.boundingBox())?.x ?? -1)
      .toBeCloseTo(PHONE.width - Math.min(PHONE.width * 0.9, 368), 0);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("a menu link navigates and closes the menu", async ({ page }) => {
    await openPage(page, "/");
    await page.getByRole("button", { name: "Menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await dialog.getByRole("link", { name: "Gallery", exact: true }).click();
    await expect(page).toHaveURL(/\/gallery$/);
    await expect(dialog).toBeHidden();
  });
});

test.describe("laptop (1366×768)", () => {
  test.use({ viewport: LAPTOP });

  test("the quick-action bar is not shown; the header carries the actions", async ({ page }) => {
    await openPage(page, "/about");
    await expect(page.getByRole("navigation", { name: "Quick actions" })).toBeHidden();
    await expect(page.getByRole("banner").getByRole("link", { name: "Admission Enquiry" })).toBeVisible();
  });
});
