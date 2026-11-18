# Polish: the details that read as professional

Each item: why it matters, the rule, where the tested code is, and the test that proves it.
All code is in `examples/site/` and passes `node examples/test/run-tests.cjs` (46 checks,
Chrome 156, 5 Nov 2026). Copy the code, then change tokens and text.

scroll-craft `references/taste.md` already sets the motion, colour, type and "browser
surfaces" floor (selection colour, caret, underline, tabular numerals). This file covers
what it does not.

## Contents

1. First paint and loading
2. Moving between pages
3. Cursor, hover and press
4. Focus
5. Sound
6. The 404 page
7. Share cards
8. Favicons and home-screen icons
9. Print
10. Search and structured data
11. States: sending, sent, failed, empty
12. The clean console
13. Release checklist

---

## 1. First paint and loading

**Why.** The first second is the first impression, and LCP is one of the three Core Web
Vitals: good is LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less, measured at the 75th
percentile of real visits [S8]. v4's own budget is stricter (first screen under 300 KB,
CLS under 0.05, see the designer brief §10).

**Rules.**
- The first screen is a real still in a real `<img>` with `width`, `height` and
  `fetchpriority="high"` [S9]. Never `loading="lazy"` on it. Lazy-load everything below.
- No page loader, no percentage counter, no skeleton shimmer. Footage swaps in silently
  over the still once it is ready.
- A CSS background used as the hero needs `<link rel="preload" as="image" fetchpriority="high">`
  because the browser cannot find it early otherwise [S9]. An `<img>` does not.
- Fonts: two Latin subsets at most on first load, `font-display: swap`, and the Tamil font
  only when the page is in Tamil. Match fallback metrics (`size-adjust`, `ascent-override`)
  if the swap visibly shifts text.
- Save-Data: `navigator.connection.saveData` is true on Chrome for Android with data saver.
  `prefers-reduced-data` has no browser support yet [S10], so use the JS flag
  (`examples/site/js/polish.js` §2) to skip walk footage.

**Code.** `examples/site/index.html` (hero `<img>`). **Tests.** "first paint: LCP element is
the hero <img> with fetchpriority=high, not lazy", "first paint: no layout shift".

## 2. Moving between pages

**Cross-document view transitions.** A multi-page static site can cross-fade between pages,
with the header held still, using CSS only. Same-origin only; Chrome/Edge 126+, Safari 18.2+;
other browsers just navigate normally [S11]. Wrap it so reduced-motion users get a plain cut:

```css
@media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  ::view-transition-old(root), ::view-transition-new(root) { animation-duration: 220ms; }
  .site-header { view-transition-name: site-header; }
}
```

Keep it short (under 300 ms) and plain. A school site is not the place for a page-wipe
spectacle; the experience lives on the home page.

**Speculation rules: the next page is already there.** Prerender same-site links when the
pointer rests on one for 200 ms (desktop) or by viewport heuristics (mobile), Chrome/Edge 121+;
Chrome caps `moderate` at 2 prerenders on desktop [S12]:

```html
<script type="speculationrules">
{ "prerender": [{ "where": { "and": [ { "href_matches": "/*" },
  { "not": { "selector_matches": "[rel~=nofollow], [download], .no-prerender" } } ] },
  "eagerness": "moderate" }] }
</script>
```

Do not prerender heavy pages on phones: mark the home link `.no-prerender` if the home walk
is several MB, because a parent on 4G pays for it.

**Testing caveat (found while testing):** Chrome will not prerender while DevTools or
automation is attached. It reports `PrerenderingDisabledByDevTools` through the CDP `Preload`
domain. The test therefore checks that hovering fires the rule and the prefetch reaches
`Ready`. Confirm real activation by hand in a normal Chrome window: DevTools > Application >
Speculative loads.

**Tests.** "view transition: runs on same-origin navigation", "view transition: skipped under
reduced motion", "speculation rules: hovering a link triggers a prerender attempt + prefetch".

## 3. Cursor, hover and press

- **Use the native cursor, correctly.** No custom cursor images (scroll-craft taste.md
  refuse list): they lag, they hide the system pointer size people set for themselves, and
  touch has no cursor anyway. Give `cursor: pointer` to every clickable thing that is not a
  link (`button`, `summary`, `label[for]`, `[role=button]`), and `not-allowed` to disabled
  controls.
- **Hover only where hover exists.** Put hover effects inside
  `@media (hover: hover) and (pointer: fine)`; on a phone a tap leaves a "stuck" hover.
- **Press feedback everywhere**, touch included: `:active { transform: scale(0.97) }`.
- Hover 120 to 180 ms, `ease-out` (scroll-craft taste.md §Motion).

**Code.** `examples/site/css/polish.css` §2, §3. **Tests.** "cursor: links and buttons
pointer, disabled not-allowed", "hover: desktop matches...", "hover: phone does not match".

## 4. Focus

**Why.** Keyboard and switch users see where they are only through focus. WCAG 2.2 AA
requires a visible focus indicator (2.4.7) and that the focused item is not entirely hidden by
author content such as a sticky header (2.4.11); the W3C technique for that is
`scroll-padding` (C43) [S13].

```css
html { scroll-padding-top: calc(var(--header-h) + 8px); scroll-padding-bottom: 96px; }
:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.on-dark :focus-visible { outline-color: var(--accent-on-dark); }
```

- `scroll-padding-bottom` covers a fixed bottom bar (v4's Call/WhatsApp/Directions/Enquire).
- `:focus-visible` gives keyboard users a ring and mouse users none, with no extra rule.
- Check the ring at 3:1 against every ground it sits on (WCAG 1.4.11), including over footage.
- The skip link is the first thing in the page and appears on focus.

**What the test found.** A plain Tab walk did not expose the bug, because Chrome scrolls an
off-screen element into the middle of the view. The real failure is a link already sitting
under the sticky header when it receives focus: the browser thinks it is visible and does not
scroll. The test parks a link there and also jumps to a `#fragment`. With `scroll-padding`
both pass; without it both fail (the control check), which proves the rule does the work.

**Tests.** The five "focus:" checks, including "focus (control)".

## 5. Sound

- Nothing makes a sound by itself, ever (WCAG 1.4.2; also simple courtesy in a staff room).
- A sound button starts as **Sound off**, `aria-pressed="false"`, and **downloads nothing**
  until pressed (create the `Audio` on first press, `preload = "none"`).
- It stops when the tab is hidden, and the label says the current state.
- Faith recordings (Qur'an recitation, nasheed, hadith) are separate, whole, opt-in listening
  items with a transcript, never background sound, never in a showreel.

**Code.** `examples/site/js/polish.js` §1. **Tests.** The four "sound:" checks.

## 6. The 404 page

**Why.** The host's raw "not found" is the most common sign of an unfinished site. (v4 on the
local server returns a bare "not found" text page.)

**Rules.**
- A real 404 status (not a 200 page that says "not found").
- The site's own header, then the three top tasks (admissions, call, WhatsApp) and the home
  link. A line in the second language.
- A "Did you mean…?" for typos (`/admision` → Admissions), from a short list of real pages.
- `noindex`. **Absolute paths** for CSS, JS and icons, because the file is served at any depth.

**Hosting.** Netlify, Cloudflare Pages and GitHub Pages serve a top-level `404.html`
automatically. Apache: `ErrorDocument 404 /404.html`. nginx: `error_page 404 /404.html;`.
`examples/tools/serve.cjs` mimics this so you can test locally.

**Code.** `examples/site/404.html`. **Tests.** The five "404:" checks.

## 7. Share cards

**Why.** Parents share school links on WhatsApp. The preview card is the first thing a new
family sees, often before the site itself.

**Rules.**
- The four required Open Graph properties are `og:title`, `og:type`, `og:image`, `og:url`
  [S14]. Add `og:image:width`, `og:image:height`, `og:image:alt`, `og:description`,
  `og:site_name`, `og:locale` (+ `og:locale:alternate` for Tamil) and
  `twitter:card = summary_large_image`.
- `og:image` must be an **absolute https URL**, 1200 x 630 (1.91:1) [S15].
- **Keep the image under 300 KB.** WhatsApp is widely reported to drop previews above about
  300 KB; Meta's WhatsApp documentation is quoted at 600 KB. Aim for the stricter number [S16].
- The card's text sits on a solid band, not over the photo: WhatsApp shows the card at about
  300 px wide.
- **No child's face on the card.** It travels to people the school never chose. Use a
  building, a corridor, a wide or from-behind shot. Avoid frames with visible blur boxes.
- One card per important page (Admissions gets its own).
- After changing a card, check it with Facebook's Sharing Debugger and LinkedIn's Post
  Inspector; WhatsApp caches previews, so test with a fresh query string (`?v=2`).

**Tool.** `node examples/tools/make-share-card.cjs --img <still> --title "..." --line "..."
--out share-card.jpg` renders a 1200 x 630 JPEG from a real still and real text, shrinks the
title until the longest word fits, and lowers JPEG quality until the file is under budget.
Tested on Rightway's drone still: 118 KB at quality 88 (an earlier version let
"Matriculation" overflow; the fit step fixed it).

**Tests.** The four "share:" checks.

## 8. Favicons and home-screen icons

Five files cover nearly every case [S17]:

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png"><!-- 180x180 -->
<link rel="manifest" href="/manifest.webmanifest"><!-- icon-192.png, icon-512.png -->
```

- The SVG can switch colours in dark mode with a `prefers-color-scheme` style inside it.
- The apple-touch icon needs a solid background (iOS fills transparent corners with black).
- `theme-color` with a light and a dark value colours the mobile browser bar.
- Use the client's real logo. Until the vector logo arrives, a plain monogram is better than
  `<link rel="icon" href="data:,">` (which is what v4 has now: no icon at all).

**Tool.** `node examples/tools/make-icons.cjs mark.svg out-dir` writes all four raster files
from one SVG with Chrome and ffmpeg. **Tests.** The two "icons:" checks.

## 9. Print

Parents print admissions pages and fee lists. Hide navigation, video and floating bars;
print link targets for phone and web links; keep headings with their text; show a
print-only line ("Printed from … Call to book a visit"). **Code.** `polish.css` §7.
**Tests.** The three "print:" checks (including a real PDF render).

## 10. Search and structured data

- One `<title>` pattern: `Page · School name · Town`. A real `meta description` with the
  phone number and hours.
- `<link rel="canonical">` on every page. Language versions on the same URL with `?lang=ta`
  can be declared with `<link rel="alternate" hreflang="ta" href="...?lang=ta">`.
- `lang="ta"` on Tamil passages, `lang="ar" dir="rtl"` on Arabic.
- JSON-LD `School` with name, url, logo, telephone, address and `foundingDate`. Only facts the
  client has confirmed, exactly as they appear on the page.
- `robots.txt` and `sitemap.xml` at the root. The 404 and the case-study layer stay out.

**Test.** "structured data: JSON-LD parses and is a School with address and phone".

## 11. States: sending, sent, failed, empty

Design every state, not just the resting one (scroll-craft taste.md §States):

- A submit button says "Sending…" and is disabled while sending; success replaces the form
  with what happens next ("The office will call you before 4:10 PM tomorrow"); failure keeps
  what was typed and offers WhatsApp or a call instead.
- WhatsApp links: `https://wa.me/<number>?text=<encodeURIComponent(message)>`, with the
  message pre-written in the page language.
- Empty states say something useful: "No dates published yet. Call +91 …".

## 12. The clean console

Before anyone sees the site: zero console errors, zero failed requests, zero 404 assets, on
every page, in English and Tamil, on desktop and phone. Juries open DevTools. scroll-craft's
`verify.md` lists the failures worth knowing about.

## 13. Release checklist

Copy into the build's notes and tick with evidence:

- [ ] LCP still is an `<img>` with width/height/fetchpriority; no loader; CLS ≈ 0
- [ ] Core Web Vitals within budget on a mid-range Android on 4G (lab), then field data after launch
- [ ] View transitions on, off under reduced motion; speculation rules not prerendering heavy pages on phones
- [ ] Native cursors; hover gated; press feedback
- [ ] Focus ring 3px, 3:1; nothing focusable hides under the header or bottom bar; skip link
- [ ] No sound by default; audio not downloaded until asked
- [ ] Designed 404 with real 404 status, top tasks, typo suggestion, noindex
- [ ] Share card per key page: 1200 x 630, under 300 KB, no child's face, absolute URL
- [ ] Favicon set + manifest + theme-color
- [ ] Print stylesheet on admissions and contact
- [ ] Title, description, canonical, hreflang, JSON-LD with confirmed facts only
- [ ] Every form state designed; WhatsApp fallback
- [ ] Clean console on every page, both languages, both sizes
- [ ] `node examples/test/run-tests.cjs` patterns ported and re-run against the real site
