# Motion performance on real (cheap) devices

The target device is a ₹10 to 15k Android phone on 4G, not the laptop you build
on. Everything here is measurable with `scripts/motion-probe.cjs` and Chrome
DevTools.

## Contents
1. The rendering pipeline in one paragraph
2. What to animate
3. Scheduling: rAF, passive listeners, batching
4. `will-change`
5. `content-visibility`
6. Images: `decode()`, sizes, priority
7. Long animation frames and INP
8. Budgets
9. How to measure

---

## 1. The pipeline

Each frame: script → style → layout → paint → composite. At 60 Hz there are
16.7ms for all of it, and on a cheap phone the main thread is 4 to 6 times
slower than a laptop. Animating a property that triggers layout redoes layout
and paint every frame; animating `transform` or `opacity` on a composited layer
only re-composites, which can happen off the main thread. CSS scroll-driven
animations of compositor properties also run off the main thread.

## 2. What to animate

| Fine every frame | Occasionally, one element, on a click | Never on scroll |
|---|---|---|
| `transform`, `translate`, `scale`, `rotate`, `opacity` | `block-size` to auto (disclosure), `clip-path` (wipes; paints), `filter: blur()` on small elements, colours | `width`, `height`, `top`, `left`, `margin`, `padding`, `font-size`, `box-shadow` on large areas, `backdrop-filter` on full screen, `transition: all` |

A registered custom property (`--p`) animated by a timeline recalculates style
on the main thread; keep the subtree it drives small (a scene, not the page).

## 3. Scheduling

- Scroll listeners are `{ passive: true }` and only set a flag. Work happens in
  one `requestAnimationFrame` callback per frame.
- In that callback: read everything (rects, scroll position), then write
  everything. A write followed by a read forces a synchronous layout.
- Only process elements near the viewport (IntersectionObserver).
- Do not animate with `setInterval`/`setTimeout`.
- Wheel, touch and keyboard scrolling stay native. No scroll-hijack library:
  they add main-thread work to every scroll and break assistive tech.

## 4. `will-change`

From web.dev: it creates a layer, which costs memory. Use it only on elements
that move continuously (scene layers), add it from JS just before a one-off
animation and remove it after, and never put it on many elements "just in
case". `will-change: transform` does not cover the individual `translate` /
`scale` properties; name the ones you animate.

## 5. `content-visibility`

`content-visibility: auto` skips rendering of off-screen sections until they
approach the viewport (Baseline since September 2025; web.dev measured a 7x
faster initial render on a long page). Pair it with
`contain-intrinsic-size: auto 800px` so the scrollbar does not jump.

Use it on long inner pages (FAQ, events list, fees tables). **Do not** use it
on sticky scenes or on anything a scroll timeline or the progress math
measures: skipped content has placeholder size until rendered, which shifts
scroll positions mid-scene. Content stays in the accessibility tree and
find-in-page still works.

## 6. Images

- `img.decode()` (Baseline since 2020) resolves when the image is decoded and
  can be shown without stalling the next frame. Use it before swapping a
  frame, a poster or a lightbox image in.
- `width` and `height` attributes on every `<img>` (no layout shift).
- The LCP image (usually the first poster): `fetchpriority="high"`, preload,
  never lazy. Everything below the first screen: `loading="lazy"`.
- Serve the size the screen needs (`srcset`/`sizes`), e.g. 720w for phones,
  1280w for laptops.
- Decoded memory = width x height x 4 bytes. See `scrub-media.md` §4.

## 7. Long animation frames and INP

- **Long animation frame (LoAF)**: a frame whose rendering was delayed more
  than 50ms. `PerformanceObserver` type `long-animation-frame` (Chromium 123+)
  reports `duration`, `blockingDuration`, and `scripts` with `invoker` and
  `sourceURL`, so you can see which handler caused it. This replaces the old
  long-task observer for animation work.
- **INP** (Interaction to Next Paint): clicks, taps and key presses, measured
  from input to the next frame. Good is 200ms or less at the 75th percentile.
  Scrolling itself is not counted, but scroll work that occupies the main
  thread delays the next tap, which is.
- Keep every input handler short: update state, let CSS animate. Long work
  goes after a yield (`await scheduler.yield?.()` or `setTimeout(0)`).

```js
new PerformanceObserver(function (list) {
  list.getEntries().forEach(function (e) {
    console.log(Math.round(e.duration), Math.round(e.blockingDuration),
      e.scripts.map(function (s) { return s.invoker + ' ' + Math.round(s.duration) + 'ms'; }));
  });
}).observe({ type: 'long-animation-frame', buffered: true });
```

## 8. Budgets

| Metric | Budget (phone, 4G) |
|---|---|
| LCP | < 2.5 s |
| INP | < 200 ms |
| CLS | < 0.05 (stricter than the 0.1 "good" line; motion pages shift easily) |
| Long animation frames during a 30-notch flick at 6x CPU | 0 over 100ms; few over 50ms |
| Main-thread work per scroll frame | < 8 ms |
| Scrubbed scene bytes (phone) | 400 to 700 KB each, loaded before reached |
| JS for motion | a few KB; no animation framework is needed for this kind of site |

## 9. How to measure

- `scripts/motion-probe.cjs --cpu 6 --width 360 --height 740` reports long
  frames during a wheel flick (worst, total blocking) plus screenshots. Run it
  on every scene. In testing it ran clean on all examples and found 3 long
  frames (worst 216ms) on a real footage-heavy home page at phone size: that
  is the kind of thing to chase with the LoAF `scripts` attribution.
- DevTools Performance panel with CPU 4x/6x and "Slow 4G": look for purple
  (layout) and green (paint) on every frame during scroll; there should be
  almost none.
- DevTools Rendering tab: Paint flashing (nothing large should flash while
  scrolling a scene), Layer borders, Frame rendering stats.
- Lighthouse mobile for LCP/CLS and total bytes; field INP from real visitors
  (web-vitals library or CrUX) once live.
- A real cheap phone. Headless Chrome does not reproduce a phone's GPU, video
  decoder, thermal throttling or memory pressure.
