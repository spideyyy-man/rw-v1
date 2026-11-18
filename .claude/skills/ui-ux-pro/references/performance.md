# Performance as UX

A slow site is a broken site for a parent on a ₹8,000 Android phone on patchy 4G. Speed is the first impression, before any design is seen. Motion-specific performance (scroll scenes, scrubbed video, frame budgets) is in the `motion-scroll-pro` skill; this file covers page load and responsiveness.

## 1. Targets (Core Web Vitals, 75th percentile of real visits)

| Metric | Good | Poor | What it feels like |
|---|---|---|---|
| LCP, Largest Contentful Paint | ≤ 2.5 s | > 4 s | "When can I see it?" |
| INP, Interaction to Next Paint (replaced FID in 2024) | ≤ 200 ms | > 500 ms | "Did my tap work?" |
| CLS, Cumulative Layout Shift | ≤ 0.1 | > 0.25 | "Why did it jump as I tapped?" |

Lab budgets for a static institutional site on a cheap phone (set them in the brief and check every page):
- First screen under about 300 KB including fonts; whole page under about 1 MB before the visitor interacts.
- Fonts on first load ≤ 90 to 120 KB (two Latin subsets). Indic web fonts only on that language's pages.
- JavaScript under about 100 KB compressed, deferred.
- LCP ≤ 2.5 s with `ux-audit.cjs --throttle` (4× CPU, 150 ms RTT, 1.6 Mbps).

## 2. LCP: make the hero arrive first

- **The hero image must be in the HTML.** If JavaScript fetches JSON and then inserts the `<img>`, the browser's preload scanner cannot see it and LCP waits for the script, the JSON and then the image. Measured on a real prototype (v4 About page, throttled phone): LCP 4.3 s in English and 7.0 s in Tamil with a JS-inserted hero, against 1.4 to 2.3 s on sibling pages whose largest element is text. Write the hero `<picture>` statically (or `<link rel="preload" as="image" imagesrcset=... imagesizes=...>`), and let JS enhance the rest.
- Hero `<img>`: `fetchpriority="high"`, never `loading="lazy"`, explicit `width`/`height`, `srcset` + `sizes` with a 720 px phone candidate, AVIF/WebP with a JPEG fallback.
- Everything below the first screen: `loading="lazy" decoding="async"`.
- Fonts: preconnect to the font host, `font-display: swap`, subset, and a metric-matched fallback so the swap does not shift layout.
- No render-blocking third-party scripts in the head. Maps, video players and social embeds load on tap (a static thumbnail with a play/"Open map" button).

## 3. CLS: reserve space

- `width` and `height` (or `aspect-ratio`) on every image, video and iframe. `ux-audit.cjs` flags images without them.
- Do not insert banners, cookie bars or "install app" prompts above existing content after load.
- Fonts: `font-size-adjust: from-font` or fallback overrides (see visual-system.md §5).
- Anything JS inserts after load shifts what is below it unless its box is reserved. Measured on the same v4 About page (throttled phone): CLS 0.13 in English and 0.18 in Tamil, over the 0.1 line; the layout-shift sources were the card beside and below the hero, moved when the JS-built picture arrived. Reserve the box in CSS (`aspect-ratio` on the empty figure) or ship the `<img>` in the HTML.
- JS that rewrites text after load (translation dictionaries, number formatting) shifts layout too: run it before first paint or render the final text in the HTML.
- Find the culprit with a `layout-shift` PerformanceObserver and read each entry's `sources[].node` (that is how the numbers above were traced).

## 4. INP: keep the main thread free

- Event handlers do the minimum, then yield (`await scheduler.yield()` where supported, else `setTimeout(0)`), so the next frame paints quickly.
- Scroll and resize listeners `passive: true` and rAF-throttled; read layout once per frame, write once (no read-write-read thrash).
- No long tasks over 50 ms during load on a 4×-throttled CPU. Split JSON parsing and DOM building.
- `content-visibility: auto` with `contain-intrinsic-size` on long below-the-fold sections.

## 5. Fast next pages on a static site

- Speculation Rules prefetch for likely next pages (Admissions, Contact) with `moderate` eagerness: progressive enhancement, ignored where unsupported. Do not prerender pages that run analytics or forms on load.

```html
<script type="speculationrules">
{ "prefetch": [{ "where": { "href_matches": "/*" }, "eagerness": "moderate" }] }
</script>
```
- Keep pages eligible for the back/forward cache: no `unload` handlers, no `Cache-Control: no-store` on HTML.
- Cache static assets for a year with hashed or versioned filenames; send HTML with a short cache and compress text (gzip or Brotli).

## 6. Save-Data and slow networks

- Respect `navigator.connection.saveData` and the user's own "Save data" toggle: stills instead of video, 720 px images, no prefetch.
- Offer a manual switch (a "Reading settings" panel) because many phones never send the hint.
- Never autoplay video on cellular; poster image first, play on request.

## 7. Measure

- Lab: `node scripts/ux-audit.cjs <urls> --throttle --budget-kb 1000` (LCP, CLS, bytes by type via CDP network events, so cross-origin fonts are counted; Resource Timing alone missed Google Fonts entirely in testing).
- Field: after launch, CrUX (PageSpeed Insights) once the site has enough traffic, or a small `web-vitals` beacon to the client's analytics.
- Always one real low-end Android phone before launch; headless Chrome cannot reproduce its decoder, thermal throttling or keyboard.

## Sources

- web.dev, Web Vitals: https://web.dev/articles/vitals · Thresholds: https://web.dev/articles/defining-core-web-vitals-thresholds
- web.dev, Optimize LCP: https://web.dev/articles/optimize-lcp · INP: https://web.dev/articles/optimize-inp · CLS: https://web.dev/articles/optimize-cls · bfcache: https://web.dev/articles/bfcache
- Chrome for Developers, Optimize image priority: https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-image-priority
- Chrome for Developers, Improve next page load performance (speculation rules): https://developer.chrome.com/docs/modern-web-guidance/guides/performance/improve-next-page-load-performance
- Chrome for Developers, Break up long tasks: https://developer.chrome.com/docs/modern-web-guidance/guides/performance/break-up-long-tasks
- Chrome for Developers, Lazy load video and audio: https://developer.chrome.com/docs/modern-web-guidance/guides/performance/lazy-load-video-and-audio
- Deeper: `motion-scroll-pro` (animation and scroll performance), `scroll-craft/references/verify.md` (scroll scenes on real phones).
