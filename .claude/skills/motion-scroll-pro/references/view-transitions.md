# Cross-document View Transitions for a static multi-page site

Page-to-page continuity with no framework and no router: two ordinary HTML
pages, a CSS opt-in on both, and a little script in `<head>`. Tested in
`examples/vt/` (index ↔ detail, link and Back button, full and Calm).

## Contents
1. Support and fallback
2. The opt-in
3. What to name, and when
4. Direction with types (`pagereveal`)
5. `pageswap` and `pagereveal` in detail
6. Timing and Calm
7. Speed: prerender, render-blocking, the 4 s timeout
8. Pitfalls

---

## 1. Support and fallback

| Piece | Chrome/Edge | Safari | Firefox |
|---|---|---|---|
| Cross-document VT (`@view-transition`) | 126 | 18.2 | not supported (Chrome's table, Nov 2026) |
| `pageswap` / `pagereveal` | 124 | 18.2 | not supported |
| `navigation.activation` | 123 | 26.2 | 147 |
| `<link rel="expect" blocking="render">` | 124 | 18.2 | not supported |
| `:active-view-transition-type()` and types | yes (Chrome 125+) | 18.2 | no |

Where it is not supported, navigation is instant. That is the fallback, and it
is a good one. Do not polyfill, and never block navigation to fake a transition.

## 2. The opt-in

Both pages, same origin:

```css
@view-transition { navigation: auto; }
```

`auto` covers link clicks, form submissions and Back/Forward (traverse). It
does not cover typing in the address bar, bookmarks or reloads. With nothing
else, you get a 200ms-ish root crossfade between pages.

## 3. What to name, and when

`view-transition-name` marks elements that should morph from their old
position to their new one instead of crossfading with the page.

- **Persistent chrome**: give the site header a name on every page
  (`site-header`). It then stays put instead of flashing.
- **The content area**: name `main` (`content`) so it can slide while the
  header stays.
- **The one element the visitor tapped**: a thumbnail that becomes the next
  page's hero. Name it **only for that navigation**, in `pageswap`, and clear
  it when the transition finishes. Names must be unique per page, and every
  named element is snapshotted, so naming every card costs memory and time.

```js
addEventListener('pageswap', function (e) {        // old page
  if (!e.viewTransition || MK.calm) return;
  var to = e.activation.entry.url;                 // where we are going
  var thumb = findThumbFor(to);
  if (!thumb) return;
  thumb.style.viewTransitionName = 'hero';
  e.viewTransition.finished.finally(function () { thumb.style.viewTransitionName = ''; });
});
```

On the detail page the hero carries `view-transition-name: hero` in CSS. On the
way back, the index page names the matching thumbnail in `pagereveal` (it
knows the item from `navigation.activation.from.url`).

Tested: forward and back both produced `::view-transition-group(hero)`, and the
Back button (traverse) transitioned too.

## 4. Direction with types

Slide forward when going deeper, backward when returning. Decide in
`pagereveal` on the new page and add a type:

```js
addEventListener('pagereveal', function (e) {
  if (!e.viewTransition) return;
  var from = navigation.activation.from && navigation.activation.from.url;
  var to = navigation.activation.entry.url;
  e.viewTransition.types.add(isDetail(to) && !isDetail(from) ? 'forwards' : 'backwards');
});
```
```css
html:active-view-transition-type(forwards) {
  &::view-transition-old(content) { animation: 220ms cubic-bezier(.4,0,1,1) both slide-out-left; }
  &::view-transition-new(content) { animation: 300ms cubic-bezier(.23,1,.32,1) both slide-in-right; }
}
```

Types are not carried over from the old page; set them on the new page.

## 5. `pageswap` and `pagereveal`

- Both fire on every same-origin cross-document navigation; `e.viewTransition`
  is null when no transition will run.
- `pageswap` (old page) fires before its last frame. `e.activation.entry.url` is
  the destination. Its `ready` rejects and `finished` resolves once the
  document is hidden; use it only to set names/types.
- `pagereveal` (new page) fires before the first render. **Register it in a
  classic, parser-blocking `<script>` in `<head>`**, not a module, `defer` or
  `async` script, or it is registered too late and never fires for this load.
  This is why `motion-kit.js` and `vt.js` load as plain head scripts.
- `e.viewTransition.skipTransition()` cancels it (for example when the new page
  restores a deep scroll position where a morph would fly across the screen).

## 6. Timing and Calm

```css
::view-transition-group(*) { animation-duration: 340ms; animation-timing-function: cubic-bezier(0.23, 1, 0.32, 1); }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 200ms; }
```

Calm (OS reduced motion or the site setting) keeps a short root crossfade and
removes slides and morphs. Opacity is not "motion animation" under WCAG 2.3.3,
and the crossfade still tells the eye the page changed:

```css
html.calm::view-transition-group(*),
html.calm::view-transition-old(*),
html.calm::view-transition-new(*) { animation-duration: 0s !important; }
html.calm::view-transition-old(root) { animation: 160ms linear both vt-fade-out !important; }
html.calm::view-transition-new(root) { animation: 160ms linear both vt-fade-in !important; }
html.calm header, html.calm main { view-transition-name: none; }
```

Tested: in Calm, the only pseudo-elements were the root group and its
old/new images; no types, no hero, no content slide.

## 7. Speed

- A transition is only as fast as the next page's first render. Keep pages
  light; inline critical CSS; do not render-block on fonts.
- **Prerender likely next pages** (Chromium) with Speculation Rules. It is a
  plain JSON script, works on static hosting, and is ignored elsewhere:

```html
<script type="speculationrules">
{ "prerender": [{ "where": { "href_matches": "/admissions*" }, "eagerness": "moderate" }] }
</script>
```

  `moderate` prerenders on hover/pointer-down. Prerendering costs data; skip it
  under Save-Data and keep the list to the two or three likely next pages.
- `<link rel="expect" blocking="render" href="#grid">` makes the browser wait
  until `#grid` is parsed, so the back-morph has its target. Use it only for an
  element near the top of the document, and measure LCP before and after.
- Chrome skips a transition (`TimeoutError`) when the navigation takes more
  than 4 seconds. On slow 4G that happens: design so an instant navigation is
  fine.

## 8. Pitfalls

- Two elements with the same name on one page: the whole transition is
  skipped. Generate names per item, or set them only for the one navigation.
- Morphing between different aspect ratios stretches the snapshot. Give the
  old and new images `object-fit: cover` via
  `::view-transition-old(hero), ::view-transition-new(hero) { height: 100%; object-fit: cover; }`
  or keep the aspect ratio the same.
- View Transitions do not move focus. After navigation, focus starts at the
  top as normal; do not add script that steals it.
- Large named areas (full-bleed hero) make big snapshots; on cheap phones keep
  the number of named elements small (header, content, one hero).
- `pagereveal` also fires on bfcache restore; code in it must be safe to run
  more than once.
- Do not animate the root with movement. Moving the whole page is the most
  nauseating transition there is.
