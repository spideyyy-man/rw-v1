# Mobile ergonomics

Design for one hand, a 360 px wide Android phone, sunlight, a slow connection, and a parent holding a child with the other hand. Working code: `examples/chrome.html` (tests in `examples/test-examples.cjs`).

## 1. Where thumbs reach, and where they miss

- Steven Hoober's observations: people shift grip constantly, and about half of phone use is one-handed. Touch accuracy is best in the centre of the screen and worst at the edges and corners (his measured accuracy runs from about 7 mm at the centre to about 12 mm in the corners). The top and bottom edges are hard because of reach and lift-off.
- So: put the frequent actions low and central, make edge targets bigger, and keep destructive or high-stakes actions away from the corners.
- NN/g: tap targets at least 1 cm × 1 cm (≈ 38 to 48 CSS px depending on the phone). Apple 44 pt, Android 48 dp. WCAG 2.5.8 (AA) sets a 24 × 24 px minimum (or 24 px spacing); treat that as the legal floor and 44 to 48 px as the design floor.
- Space neighbouring targets at least 8 px apart; separate risky actions further.

## 2. The bottom action bar

The highest-value pattern for a local institution on phones. Tested in `examples/chrome.html`:

```css
.actions { position: fixed; inset: auto 0 0 0; display: grid; grid-template-columns: repeat(4, 1fr);
  padding-bottom: env(safe-area-inset-bottom, 0px); }            /* clears the iPhone home bar */
.actions a { min-height: 64px; display: flex; flex-direction: column; align-items: center;
  justify-content: center; font: 600 .875rem/1.15 var(--font-text); }  /* icon + word, 14px+ */
body { padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)); } /* content never hides under it */
html { scroll-padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px) + 12px); } /* 2.4.11 */
/* the keyboard is up: get out of the way */
body:has(:is(input:not([type=checkbox],[type=radio]), textarea, select):focus) .actions { display: none; }
@media (min-width: 960px) { .actions { display: none; } }        /* laptops get header actions */
```

Plus `viewport-fit=cover` in the viewport meta (needed for `env(safe-area-inset-*)`) and `interactive-widget=resizes-content` so the keyboard shrinks the layout instead of covering it.

Rules:
- Three or four actions, each an icon **and** a word (Call, WhatsApp, Directions, Enquire). Icons alone are guessed wrong.
- The bar is a `<nav aria-label="Quick actions">`; each action a real link (`tel:`, `wa.me`, map URL, form anchor).
- Same order on every page (WCAG 3.2.6 Consistent Help asks that help mechanisms such as contact details and chat stay in the same relative order across pages).
- Dark, solid ground; never translucent.

**Verified in Chrome 156:** with `scroll-padding` removed, tabbing forward left 2 focus stops completely hidden under the bar (WCAG 2.4.11 failure); with it, zero. Browsers use `scroll-padding` when they scroll a newly focused element into view, which is why it is the W3C's listed sufficient technique (C43).

## 3. The sticky header on phones

- Small (≈ 64 px), opaque, contains brand, language, the primary action, Menu. Measure that it fits 360 px and 320 px (the example failed at first: see ia-navigation.md §3).
- Hide on scroll down, show on a small scroll up (NN/g partial persistence), `transform` only, passive scroll listener, rAF-throttled.
- Never hide while it contains focus: `.hdr[data-hidden=true]:not(:focus-within) { transform: translateY(-100%) }`.
- `scroll-padding-top` = header height + a margin, so in-page links and focused fields land below it.

## 4. Viewport units and the keyboard

- Use `svh` for "must fit the first screen" (the smallest viewport, browser bars shown), `dvh` for sheets that must track the bars, `lvh` rarely. `100vh` on phones is taller than the visible area.
- Test every form with the on-screen keyboard open on a real Android phone. Headless Chrome does not simulate the keyboard.
- Never put the only submit button in a fixed footer that the keyboard covers.

## 5. Gestures and input

- Every action works with a single tap. Swipe carousels need visible buttons too; dragging needs a click alternative (WCAG 2.5.7 Dragging Movements, AA).
- No hover-only content. Gate hover effects to `(hover: hover) and (pointer: fine)`.
- Do not hijack scroll speed or direction on content pages. Scroll-driven scenes follow the `scroll-craft` and `motion-scroll-pro` rules and always have a skip.
- `touch-action: manipulation` on custom controls removes double-tap zoom delay without blocking pinch zoom. Never block pinch zoom in the viewport meta (WCAG 1.4.4).

## 6. Phone-first content checks

- The first screen at 360 × 740 shows: what this is, where, and the primary action. Count it on a screenshot.
- Phone numbers as `tel:` links, and also as visible text for people on laptops.
- Addresses with a map link (`https://www.google.com/maps/search/?api=1&query=<encoded>`), plus copy-address.
- Long pages get a "back to top" only if they are very long; the header's reappearance on scroll up usually does this job.
- Sunlight: contrast at AA minimum, prefer 7:1 for body text on key pages.

## Sources

- Steven Hoober, How do users really hold mobile devices? (UXmatters, 2013): https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- Steven Hoober, Design for fingers, touch, and people, part 3 (UXmatters, 2017): https://www.uxmatters.com/mt/archives/2017/07/design-for-fingers-touch-and-people-part-3.php
- NN/g, Touch target size: https://www.nngroup.com/articles/touch-target-size/
- NN/g, Sticky headers (2021): https://www.nngroup.com/articles/sticky-headers/
- W3C, Understanding 2.4.11 Focus Not Obscured (Minimum), technique C43, failure F110: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- W3C, Understanding 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- W3C, Understanding 2.5.7 Dragging Movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- W3C, Understanding 3.2.6 Consistent Help: https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html
- MDN, scroll-padding: https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding · env(): https://developer.mozilla.org/en-US/docs/Web/CSS/env
