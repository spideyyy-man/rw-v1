# Verifying motion with Playwright

Motion has no single state, so one screenshot proves nothing. Verify with
numbers (computed values at known scroll positions), with pictures (a contact
sheet you actually read), and under load (CPU throttling, long-frame capture).
scroll-craft `references/verify.md` adds a contrast-over-media pass, dead-cue
detection for its engine, and the real-phone notes; use both on a scroll site.

## Contents
1. Setup
2. The two ready-made tools
3. Recipes
4. Reading the numbers
5. What a green run does not prove

---

## 1. Setup

```js
const { launch, serve, frames, scrollToP, throttle } = require('<skill>/scripts/pw.cjs');
```

`pw.cjs` finds `playwright-core` (project `node_modules`, `PLAYWRIGHT_CORE`, or
`D:/RW/v2/node_modules/playwright-core` on this machine) and Chrome
(`CHROME_PATH` or the default install path). `serve.cjs` is a static server
with HTTP Range support (video seeking needs it), bound to 127.0.0.1.

## 2. The two ready-made tools

**`examples/test-examples.cjs`**: the regression suite for this skill's
patterns (44 checks). Run it after changing any example; copy its checks into a
project's own test file.

**`scripts/motion-probe.cjs`**: point it at any page.

```bash
node <skill>/scripts/motion-probe.cjs --url http://127.0.0.1:4810/ --scene "#walk" \
  --steps 12 --out lab/probe --cpu 6 --width 360 --height 740 --settle 250
node <skill>/scripts/motion-probe.cjs --url http://127.0.0.1:4810/ --scene "#walk" --reduced --flick 0
```

It writes `step-NN.png`, `sheet.png` (contact sheet with labels) and
`report.json` with: change per step, motion share, dead steps, cut steps, and
the long animation frames of a 30-notch wheel flick at the chosen CPU rate.

## 3. Recipes

### Scroll to an exact scene progress

```js
await scrollToP(page, '#scene', 0.4);     // top + 0.4 * (height - innerHeight), then 3 rAFs
```

Wait for frames, not timeouts: `frames(page, 3)` waits three
`requestAnimationFrame`s, enough for style, layout and paint of the new
position. Add a settle time only for media (seeks, decodes).

### Read the motion state as numbers

```js
const s = await page.evaluate(() => {
  const el = document.querySelector('#scene');
  return {
    p: +getComputedStyle(el).getPropertyValue('--p'),
    lineOpacity: [...el.querySelectorAll('.line')].map((l) => +getComputedStyle(l).opacity),
    near: getComputedStyle(el.querySelector('.near')).translate,   // NOT .transform
    cut: +getComputedStyle(el.querySelector('.tone'), '::after').opacity,
  };
});
```

Individual `translate`/`scale`/`rotate` do not appear in the computed
`transform`; read them by name (a test once reported "no layer movement" for
this reason).

### Native path vs fallback

Run the same positions with `?fallback=1` (or whatever switch the page has) and
compare. If the producers disagree, Safari or Firefox visitors see a different
page than you tested.

### Reversibility

Scroll forward to p = 1, back to p = 0.25, and compare the full state to the
first visit at 0.25. Anything that differs (a reveal that only plays once, a
frame index that lags) is a bug in a scroll-linked effect.

### Triggered and time-based UI

Sample mid-transition to prove something animates rather than jumps:

```js
await page.click('#open'); await page.waitForTimeout(60);
const mid = +(await page.evaluate(() => getComputedStyle(dlg).opacity));   // expect 0 < mid < 1
```

Take timing samples inside the page (`setTimeout` within one `page.evaluate`),
not with `page.click` + `waitForTimeout`: runner latency varies by tens of
milliseconds and made a 180ms exit check flaky until it was moved in-page.

Check durations and delays from computed style
(`animationDelay`, `transitionTimingFunction`) instead of eyeballing.

### Frame comparison and motion share

`motion-probe` downsamples each screenshot to 192 x 108, compares luminance
with the previous step (delta > 16 of 255 counts as changed), and reports:

- `change` per step: share of the screen that changed.
- `motionShare`: share of the screen that changed at any step.
- `DEAD`: change under 0.5% inside a scene (the hand moved, nothing did).
- `CUT`: change over 60%. Authored cuts are fine; unplanned ones are not. With
  few steps, fast continuous motion also exceeds 60%; add steps to tell them
  apart.

### Long frames under CPU throttling

```js
await context.addInitScript(() => {
  window.__loaf = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__loaf.push(
    { d: Math.round(e.duration), scripts: e.scripts.map((s) => s.invoker) })))
    .observe({ type: 'long-animation-frame', buffered: true });
});
const cdp = await throttle(page, 6);                 // Emulation.setCPUThrottlingRate
await page.mouse.move(640, 400);
for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16); }
```

Use real wheel input (`page.mouse.wheel`), not `scrollTo`, for this test: it
exercises the same event path as a visitor.

### Network: what loads, when

```js
page.on('request', (r) => { if (r.url().includes('/seq/')) seqRequests++; });
page.on('requestfinished', (r) => { if (r.url().includes('poster')) order.push('poster-done'); });
```

Assert that motion assets start after the LCP image, and that Calm and
Save-Data request none.

### Reduced motion and the site setting

```js
const ctx = await browser.newContext({ reducedMotion: 'reduce' });
// or: await page.emulateMedia({ reducedMotion: 'reduce' });
// site setting: await page.evaluate(() => localStorage.setItem('motion-pref', 'calm')); await page.reload();
```

Assert `document.getAnimations().length === 0`, unpinned stages, everything
visible, shorter page.

### View Transitions across documents

Screenshots of a 300ms cross-document transition are unreliable. Instead,
log from `pagereveal` (in `sessionStorage`, which survives the navigation):
whether `e.viewTransition` existed, its `types`, and after `ready` the list of
pseudo-elements from `document.getAnimations()`. Then assert, for example,
that `::view-transition-group(hero)` exists going forward and back, and that
Calm has only the root group. See `examples/vt/vt.js`.

### Phone viewport

Run every probe at 360 x 740 too. Mobile layouts are often different
compositions (portrait crops, a band instead of a column).

## 4. Reading the numbers

- A scrub scene with change under ~5% per step is suspect even if it is not
  "dead": something may cover the picture. In testing, a caption plate
  stretched to `height: 100%` covered the canvas; the frame index advanced
  correctly and every numeric check passed, but change per step was 1.4%.
  Reading `sheet.png` showed it at once.
- Motion share near 1.0 on every step of a page that should feel calm means
  everything moves; check the motion inventory.
- One long frame during the first notches is often image decoding or a lazy
  script; check `scripts[].invoker` / `sourceURL`.

## 5. What a green run does not prove

- That it feels good. Scroll it yourself, slowly and fast, and with a
  keyboard (Space, Page Down, Tab).
- Real phones: GPU, video decoder, Low Power Mode, memory pressure, touch
  inertia. Test on at least one cheap Android phone over mobile data.
- Comfort: a short session with a motion-sensitive person before launch.
- Contrast of text over moving pictures at every frame: scroll-craft's harness
  measures it.
