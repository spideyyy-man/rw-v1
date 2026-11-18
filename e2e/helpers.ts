import type { Page } from "@playwright/test";

/** Every page of the site (the sitemap's list, kept here as the test's own source of truth). */
export const ROUTES = [
  "/",
  "/about",
  "/academics",
  "/achievements",
  "/admissions",
  "/contact",
  "/facilities",
  "/gallery",
  "/privacy",
  "/terms",
] as const;

export const PHONE = { width: 360, height: 740 } as const;
export const LAPTOP = { width: 1366, height: 768 } as const;

/** Third-party frames (the Google Maps embed) log their own noise; only our pages count. */
const THIRD_PARTY = /^https:\/\/(maps|www)\.google(apis)?\.com|^https:\/\/maps\.gstatic\.com/;

/** Collects console errors and uncaught exceptions raised by the site's own code. */
export function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    if (THIRD_PARTY.test(msg.location().url ?? "")) return;
    errors.push(`console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

/**
 * Opens a page and waits until React has hydrated it (the header's Menu
 * button has its React props), so a first click is never lost to a page
 * that is painted but not yet interactive. The dev server can be slow here.
 */
export async function openPage(page: Page, url: string) {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => {
    const el = document.querySelector('button[aria-controls="mobile-nav"]');
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  });
}

/** Scrolls to the bottom in steps, so anything that waits for the viewport has arrived. */
export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(400);
}
