import { expect, test } from "@playwright/test";
import { openPage } from "./helpers";

const WHATSAPP = "https://wa.me/917708050500";

test.describe("admission enquiry form", () => {
  test.beforeEach(async ({ page }) => {
    // Record what the form asks the browser to open instead of leaving the site.
    await page.addInitScript(() => {
      const opened: string[] = [];
      (window as unknown as { __opened: string[] }).__opened = opened;
      window.open = ((url?: string | URL) => {
        opened.push(String(url));
        return null;
      }) as typeof window.open;
    });
    await openPage(page, "/admissions#enquiry");
  });

  const form = (page: import("@playwright/test").Page) =>
    page.getByRole("form", { name: "Admission enquiry" });

  test("an empty send lists what is missing, focuses the list and marks the title", async ({ page }) => {
    await form(page).getByRole("button", { name: "Send on WhatsApp" }).click();

    const summary = page.getByRole("group", { name: "Please check these" });
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(summary.getByRole("link")).toHaveText(["Enter your name", "Enter your mobile number"]);
    await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel("Mobile number")).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveTitle(/^Error: /);

    // A summary link moves focus to its field.
    await summary.getByRole("link", { name: "Enter your mobile number" }).click();
    await expect(page.getByLabel("Mobile number")).toBeFocused();

    // Nothing was sent.
    expect(await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened)).toEqual([]);
  });

  test("a changed field is checked when it is left, and re-checked while it is fixed", async ({ page }) => {
    const phone = page.getByLabel("Mobile number");
    await phone.fill("12345");
    await phone.blur();
    await expect(form(page).getByText("Enter a 10-digit mobile number, like 98765 43210")).toBeVisible();

    await phone.fill("098765 43210");
    await expect(form(page).getByText("Enter a 10-digit mobile number, like 98765 43210")).toHaveCount(0);

    const email = page.getByLabel("Email");
    await email.fill("parent@");
    await email.blur();
    await expect(
      form(page).getByText("Enter an email address like name@example.com, or leave it empty"),
    ).toBeVisible();
  });

  test("a valid enquiry opens WhatsApp to the school office with the message written out", async ({ page }) => {
    await page.getByLabel("Your name").fill("Test Parent");
    await page.getByLabel("Mobile number").fill("+91 98765-43210");
    await page.getByLabel("Class you are asking about").selectOption("UKG");
    await page.getByLabel("Your question").fill("Is there a seat in UKG?");
    await form(page).getByRole("button", { name: "Send on WhatsApp" }).click();

    const text = [
      "Hello Rightway Matriculation School,",
      "I am Test Parent. I would like to ask about admission for UKG.",
      "Is there a seat in UKG?",
      "Mobile: +91 98765-43210",
      "(Sent from the school website)",
    ].join("\n");
    const expected = `${WHATSAPP}?text=${encodeURIComponent(text)}`;

    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    expect(opened).toEqual([expected]);
    const url = new URL(opened[0]);
    expect(url.origin + url.pathname).toBe(WHATSAPP);
    expect(url.searchParams.get("text")).toBe(text);

    // The page confirms, and offers the same message again and other routes.
    await expect(page.getByRole("heading", { name: "Your message is ready in WhatsApp" })).toBeVisible();
    await expect(page.getByRole("link", { name: "open it here" })).toHaveAttribute("href", expected);
    await expect(page.getByRole("link", { name: "Send the same message by email" })).toHaveAttribute(
      "href",
      /^mailto:rightwayislamicschool@gmail\.com\?subject=Admission%20enquiry&body=/,
    );
    await expect(page.getByRole("link", { name: "call +91 77080 50500", exact: true })).toHaveAttribute(
      "href",
      "tel:+917708050500",
    );
  });
});
