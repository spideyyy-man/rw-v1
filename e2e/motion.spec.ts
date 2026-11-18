import { expect, test, type Page } from "@playwright/test";
import { LAPTOP, PHONE, ROUTES, openPage, scrollThrough, trackErrors } from "./helpers";

/** Elements a person could see that are fully transparent. */
async function invisibleElements(page: Page, { skipDecorative = false } = {}) {
  return page.evaluate((skipDecorative) => {
    const found: string[] = [];
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      if (skipDecorative && el.closest('[aria-hidden="true"]')) continue;
      const s = getComputedStyle(el);
      if (s.display === "none" || s.visibility === "hidden" || parseFloat(s.opacity) > 0.01) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const text = (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40);
      found.push(`${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join(".")} "${text}"`);
    }
    return found;
  }, skipDecorative);
}

/** Where the journey section starts and how far it scrolls. */
async function journeyGeometry(page: Page) {
  return page.evaluate(() => {
    const s = document.querySelector<HTMLElement>('section[aria-label^="A student"]')!;
    const top = s.getBoundingClientRect().top + window.scrollY;
    return { top, distance: s.offsetHeight - window.innerHeight };
  });
}

async function scrollJourneyTo(page: Page, progress: number) {
  const { top, distance } = await journeyGeometry(page);
  const target = top + distance * progress;
  // Wheel in steps, as a person scrolls, so scroll-linked code sees the movement.
  for (let i = 0; i < 40; i++) {
    const y = await page.evaluate(() => window.scrollY);
    const left = target - y;
    if (Math.abs(left) < 4) break;
    await page.mouse.wheel(0, Math.max(-400, Math.min(400, left)));
    await page.waitForTimeout(40);
  }
  await page.evaluate((t) => window.scrollTo(0, t), target);
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const route of ROUTES) {
    test(`${route}: nothing is left transparent`, async ({ page }) => {
      await openPage(page, route);
      await scrollThrough(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      expect(await invisibleElements(page)).toEqual([]);
    });
  }

  test("the home page shows the still journey: every stage as text, no tall scroll stage", async ({ page }) => {
    await page.setViewportSize(LAPTOP);
    await openPage(page, "/");
    await expect(page.getByRole("heading", { level: 1, name: "Every Child Begins a Journey." })).toBeVisible();
    for (const stage of ["Kindergarten", "Primary Education", "Middle School", "Secondary Education"]) {
      await expect(page.getByRole("heading", { level: 2, name: stage })).toBeVisible();
    }
    await expect(page.locator('section[aria-label^="A student"]')).toHaveCount(0);
  });

  test("the menu and the image viewer open at once, fully visible", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openPage(page, "/gallery");
    await page.getByRole("button", { name: "Menu" }).click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    expect(await invisibleElements(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: /^Open image:/ }).first().click();
    const viewer = page.getByRole("dialog", { name: /^Image viewer:/ });
    await expect(viewer).toBeVisible();
    expect(await invisibleElements(page)).toEqual([]);
  });
});

test.describe("home journey (motion allowed)", () => {
  test.use({ reducedMotion: "no-preference", viewport: LAPTOP });

  test("the first phase is in the server HTML and readable with JavaScript off", async ({ browser, request }) => {
    const html = await (await request.get("/")).text();
    expect(html).toContain("Every Child Begins a Journey.");
    expect(html).toContain("Skip the journey");

    const context = await browser.newContext({ javaScriptEnabled: false, viewport: LAPTOP });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Every Child Begins a Journey." })).toBeVisible();
    // Only decorative layers (aria-hidden) may start transparent; no words may.
    const hiddenWords = (await invisibleElements(page, { skipDecorative: true })).filter((e) => !e.endsWith('""'));
    expect(hiddenWords).toEqual([]);
    await context.close();
  });

  test("scrolling walks the stages in order and the words settle fully visible", async ({ page }) => {
    await openPage(page, "/");
    const heading = page.locator('section[aria-label^="A student"] :is(h1, h2)').first();
    await expect(heading).toHaveText("Every Child Begins a Journey.");

    const stops: [number, string][] = [
      [0.2, "Kindergarten"],
      [0.4, "Primary Education"],
      [0.6, "Middle School"],
      [0.79, "Secondary Education"],
      [0.97, "Where Talents Take Flight."],
      [0.02, "Every Child Begins a Journey."],
    ];
    for (const [progress, title] of stops) {
      await scrollJourneyTo(page, progress);
      await expect(heading).toHaveText(title);
      await expect
        .poll(() => heading.evaluate((el) => parseFloat(getComputedStyle(el.parentElement!).opacity)))
        .toBe(1);
    }
    // One h1 at the start; stations are h2 while they show.
    await expect(page.locator("h1:visible")).toHaveCount(1);
  });

  test("the travelled road and the student follow the scroll", async ({ page }) => {
    await openPage(page, "/");
    const avatarAt = () =>
      page.evaluate(() => {
        // The student is the group drawn around the 22-unit white disc.
        const g = document.querySelector('section[aria-label^="A student"] svg circle[r="22"]')!.parentElement!;
        const r = g.getBoundingClientRect();
        return { x: Math.round(r.x), y: Math.round(r.y) };
      });
    const start = await avatarAt();
    await scrollJourneyTo(page, 0.5);
    await page.waitForTimeout(600);
    const middle = await avatarAt();
    expect(Math.abs(middle.x - start.x) + Math.abs(middle.y - start.y)).toBeGreaterThan(100);
  });

  test("leaving the journey, coming back and reloading keep it working, with no errors", async ({ page }) => {
    const errors = trackErrors(page);
    await openPage(page, "/");
    const heading = page.locator('section[aria-label^="A student"] :is(h1, h2)').first();
    await scrollJourneyTo(page, 0.6);
    await expect(heading).toHaveText("Middle School");

    // Past the journey (its timeline is released), then back into it.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    await scrollJourneyTo(page, 0.4);
    await expect(heading).toHaveText("Primary Education");
    await expect
      .poll(() => heading.evaluate((el) => parseFloat(getComputedStyle(el.parentElement!).opacity)))
      .toBe(1);

    // And once more, so the rebuilt journey is released and rebuilt again.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    await scrollJourneyTo(page, 0.2);
    await expect(heading).toHaveText("Kindergarten");

    // Reload part-way down: the page comes back whole.
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "Every Child Begins a Journey." })).toBeVisible();
    await expect(page.locator('section[aria-label^="A student"] svg circle[r="22"]').first()).toBeAttached();
    await page.waitForTimeout(1000);
    expect(errors, errors.join("\n")).toEqual([]);
  });

  test("Skip the journey moves past it", async ({ page }) => {
    await openPage(page, "/");
    await page.getByRole("link", { name: "Skip the journey" }).click();
    await expect(page).toHaveURL(/#school-overview$/);
    await expect(page.getByRole("heading", { name: "Education That Goes Beyond Classrooms." })).toBeInViewport();
  });
});

test.describe("interactive parts", () => {
  test("FAQ: one answer open at a time", async ({ page }) => {
    await openPage(page, "/admissions");
    const q1 = page.getByRole("button", { name: "Which classes are open for admission?" });
    const q2 = page.getByRole("button", { name: "What documents are required?" });
    const a1 = page.getByText("Rightway Matriculation School offers classes from LKG to Class X.");
    const a2 = page.getByText("The school office gives you the list of documents when you enquire.");

    await expect(q1).toHaveAttribute("aria-expanded", "true");
    await expect(a1).toBeVisible();
    await expect(a2).toBeHidden();

    await q2.click();
    await expect(q2).toHaveAttribute("aria-expanded", "true");
    await expect(q1).toHaveAttribute("aria-expanded", "false");
    await expect(a2).toBeVisible();
    await expect(a1).toBeHidden();

    await q2.click();
    await expect(q2).toHaveAttribute("aria-expanded", "false");
    await expect(a2).toBeHidden();
  });

  test("gallery: a filter narrows the pictures; the viewer pages with arrows and closes on Escape", async ({ page }) => {
    await openPage(page, "/gallery");
    const tiles = page.getByRole("button", { name: /^Open image:/ });
    await expect(tiles).toHaveCount(12);

    await page.getByRole("button", { name: "Sports", exact: true }).click();
    await expect(page.getByRole("button", { name: "Sports", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(tiles).toHaveCount(2);

    await page.getByRole("button", { name: "All", exact: true }).click();
    await expect(tiles).toHaveCount(12);

    const first = tiles.first();
    await first.click();
    const viewer = page.getByRole("dialog", { name: /^Image viewer:/ });
    await expect(viewer).toBeVisible();
    await expect(viewer.getByRole("button", { name: "Close image viewer" })).toBeFocused();
    await expect(viewer.locator("figcaption")).toContainText("(1 of 12)");

    await page.keyboard.press("ArrowRight");
    await expect(viewer.locator("figcaption")).toContainText("(2 of 12)");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(viewer.locator("figcaption")).toContainText("(12 of 12)");

    await page.keyboard.press("Escape");
    await expect(viewer).toBeHidden();
    await expect(first).toBeFocused();
  });
});
