# Visual system: tokens, grid, spacing, type, colour

This file is the system (structure, numbers, checks). The taste floor (what looks premium, the refuse list, the squint test) is in `scroll-craft/references/taste.md`; read both before styling. Working code: `examples/tokens.css`, `examples/type-and-colour.html`.

## 1. Tokens in three tiers

| Tier | Holds | Example | Who reads it |
|---|---|---|---|
| 1. Primitive | Raw values, named by what they are | `--navy-900: #0F1B2D` | Only tier 2 |
| 2. Semantic | Roles, named by job | `--color-action`, `--color-ink-soft`, `--space-4`, `--step-2` | Components and pages |
| 3. Component | One component's knobs | `--btn-h`, `--field-border` | That component |

Why: re-theming a client is a tier-1 edit; contrast is checked once per semantic pair; a page never says `#0F1B2D`. Plain CSS custom properties are enough on a no-build static site; no token pipeline needed.

Re-check every declared text/ground pair after a palette change:

```bash
node scripts/contrast.cjs --css examples/tokens.css --pair ink:canvas --pair ink-soft:canvas --pair action-ink:action --pair line:canvas:ui --pair focus:canvas:ui
```

**Trap (found while testing the example):** redefining a token on a subtree does not re-style text that inherited a computed value. A `lang="ta"` block that set `--lh-body: 1.75` and `--font-text: <Tamil stack>` still rendered at the English 1.6 line height in the English font stack, because `<body>` had already resolved `font: ... var(--lh-body) var(--font-text)`. Restate the property where the token changes: `[lang|="ta"] { font-family: var(--font-text); line-height: var(--lh-body); }`. Use the attribute selector there, not `:lang()`, or every heading inside inherits body line height (`:lang(ta)` outranks `h1`). scroll-craft's taste.md documents the same trap for colour.

## 2. Spacing

- 4 px base, a short named scale (`--space-1` … `--space-10`: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- Proximity carries grouping: tight inside a group (8 to 16), loose between groups (32 to 64), section breaks fluid (`clamp(48px, 6vw + 1rem, 128px)`).
- More space above a heading than below it.
- Gutters fluid: `clamp(1rem, 4vw, 2.5rem)`. Text column max about 65ch.

## 3. Layout grid

- Content-out, not 12-column-in. Most institutional pages need three widths: text (≈ 65ch), wide (≈ 76rem), full bleed.
- `grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr))` gives responsive columns with no breakpoint and never overflows at 320 px.
- Container queries (`container-type: inline-size`) for components that sit in both a sidebar and a main column.
- Breakpoints in `em` or set where the content breaks, not at device widths. Always check 320, 360, 390, 768, 1024, 1366, 1920.
- One alignment axis per section. Asymmetry is fine; accidental misalignment is not.

## 4. Type scale

Fluid steps mixing `rem` and `vw` so browser zoom and the phone's text-size setting still work (Chrome guidance: never size text with viewport units alone, keep each step's max ≤ 2.5× its min, leave the root font size to the browser).

```css
--step-0: clamp(1rem, .96rem + .2vw, 1.125rem);    /* body 16 → 18 */
--step-2: clamp(1.375rem, 1.2rem + .8vw, 1.875rem); /* h3 */
--step-4: clamp(2.125rem, 1.6rem + 2.4vw, 3.75rem); /* h1 */
```

- Body 16 to 18 px, line height 1.5 to 1.6 (Latin). Smallest text 14 px (Tamil 15 px).
- Headings line height 1.05 to 1.2 (Latin), `text-wrap: balance`; paragraphs `text-wrap: pretty`.
- Two families maximum: display and text. A third script (Tamil, Arabic) is not a third family in this count; it is the same role in another script.
- Tabular figures (`font-variant-numeric: tabular-nums`) in tables, fees, timings.
- Opt in to the phone's OS text size where supported: `<meta name="text-scale" content="scale">` (Chrome guidance, 2025–26). Then test at 200%: nothing clipped, containers grow (`min-height`, never fixed `height` on text boxes).

## 5. Pairing, including Indic scripts

Pick the Latin pair first (display + text), then a script partner for each role whose weight and x-height feel close. For Tamil:

| Role | Latin (example) | Tamil partner | Notes |
|---|---|---|---|
| Display | Fraunces 600 | Hind Madurai 600 | Load only on Tamil pages, Tamil subset |
| Text | Plus Jakarta Sans | System Tamil: Noto Sans Tamil (Android), Tamil Sangam MN (iOS), Nirmala UI (Windows) | Zero download; tested: Nirmala UI rendered all glyphs in Chrome on Windows |

Tamil metrics (tested in `examples/type-and-colour.html`):
- Headings at about 0.8× the English size, line height 1.3. Body at the English size, line height 1.7 to 1.8. Minimum 15 px.
- No capitals and no letter-spacing on labels: Tamil has no case, and tracking only adds width and makes words look broken apart. Use weight for emphasis, not italics: W3C's Tamil layout notes say italic is not a traditional feature, and browsers fake it with a synthetic slant.
- Allow at least 30 to 50% more length than English and an extra line in every button and chip. Buttons must wrap, never clip: the test checks `scrollWidth <= clientWidth` at 320 px.
- Line breaks only at spaces; never hyphenate Tamil.

Font loading: `font-display: swap`, preconnect to the font host, subset (Latin only on English pages), and match fallback metrics so the swap does not shift layout (`font-size-adjust: from-font`, or `size-adjust` / `ascent-override` on a local fallback `@font-face`).

## 6. Colour system

- Roles, not swatches: canvas, surface, surface-alt, ink, ink-soft, line, action, action-ink, chat (WhatsApp), danger, danger-bg, focus, night, night-ink, night-accent.
- Contrast (WCAG 2.2 AA): body text 4.5:1; large text (24 px+, or 18.66 px+ bold) 3:1; input borders, icons that carry meaning, focus rings 3:1 against what is next to them (1.4.11).
- Never colour alone for state (errors get an icon, text and a thicker border; current page gets an underline).
- A gold, yellow or light accent usually fails on light grounds: restrict it to dark grounds and say so in the token comment.
- Text over photographs: put words on a solid band or a measured scrim, then measure on the rendered pixels (scroll-craft verify.md does this for scroll scenes). `ux-audit.cjs` flags text on background images as "measure manually".
- Dark sections: restate `color` where you restate the ink token (see §1 trap).
- APCA is not a WCAG 2.2 requirement; use the WCAG 2 ratio for conformance.

## 7. Shape, depth, iconography

- One radius scale (6 / 12 / pill), held across the site.
- Two or three elevation steps; shadows tinted to the canvas hue.
- One open-licence stroke icon set, 24 px grid. Every icon that does something has a visible label, except universally known Close and Menu (they still get an accessible name).

## Sources

- Chrome for Developers, Respect OS text scale: https://developer.chrome.com/docs/modern-web-guidance/guides/accessibility/respect-os-text-scale
- Chrome for Developers, Visually stable font fallbacks: https://developer.chrome.com/docs/modern-web-guidance/guides/visual-design/visually-stable-font-fallbacks
- Chrome for Developers, Fluid scaling / Design token reactivity: https://developer.chrome.com/docs/modern-web-guidance/guides/css/fluid-scaling
- MDN, text-wrap: https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap
- W3C, Understanding 1.4.3 / 1.4.11 contrast: https://www.w3.org/WAI/WCAG22/quickref/
- W3C, Tamil Layout Requirements (draft note, 2024): https://www.w3.org/TR/2024/DNOTE-ilreq-taml-20240702
- Google Fonts, Noto Sans Tamil: https://fonts.google.com/noto/specimen/Noto+Sans+Tamil · Hind Madurai: https://fonts.google.com/specimen/Hind+Madurai
- Deeper: `scroll-craft/references/taste.md` (taste floor), design-skills plugin `design-systems` (token governance, naming) and `design-elevation` (visual polish).
