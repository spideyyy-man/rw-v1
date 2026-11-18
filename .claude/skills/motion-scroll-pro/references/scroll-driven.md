# Scroll-driven animation, sticky scenes, layers, cuts, kinetic type

Native CSS first, a JS fallback that produces the same numbers, and a Calm
layout. Every pattern here runs in `examples/` and is checked by
`examples/test-examples.cjs`.

## Contents
1. Support and feature detection
2. `scroll()` and `view()` timelines, `animation-range`
3. The `--p` contract: one progress value, two producers
4. Sticky scenes
5. Parallax and dimensional layers
6. Crossfades and cuts
7. Kinetic type tied to scroll
8. Scroll-triggered (not scrubbed) animation
9. The JS fallback, done properly
10. Pitfalls

---

## 1. Support and feature detection

| Feature | Chrome/Edge | Safari | Firefox |
|---|---|---|---|
| `animation-timeline: scroll()/view()`, `animation-range` | 115 | 26 | in flux in late 2026: MDN marks it "Baseline 2026", Chrome's table lists Firefox 159. Check at build time |
| `timeline-scope` | 116 | 26 (shipped with the timelines; verify) | as above |
| `timeline-trigger` / `animation-trigger` (scroll-triggered) | 145 | no | no |
| `@property` (needed to animate `--p`) | 85 | 16.4 | 128 |

Detect in CSS and JS the same way, and give yourself a switch to force the
fallback for testing:

```css
@supports (animation-timeline: view()) {
  html:not(.mk-js-scroll):not(.calm) .thing { /* native */ }
}
```
```js
var native = CSS.supports('animation-timeline: view()') &&
  new URLSearchParams(location.search).get('fallback') !== '1';
if (!native) document.documentElement.classList.add('mk-js-scroll');
```

Content must be complete and visible with no animation at all. Animation is
added on top, never needed to reveal something.

## 2. `scroll()` and `view()` timelines

- `scroll(root block)`: progress of a scroller (0 at top, 1 at bottom). Use for
  page-level progress.
- `view()`: progress of an element crossing its scroller's viewport. Use for
  things tied to one element's journey.

```css
.progress { transform-origin: 0 50%; transform: scaleX(0); }
@supports (animation-timeline: scroll()) {
  html:not(.mk-js-scroll):not(.calm) .progress {
    animation: grow linear both;
    animation-timeline: scroll(root block);   /* AFTER the shorthand */
  }
}
@keyframes grow { to { transform: scaleX(1); } }
```

`animation-range` picks the part of a view timeline the animation spans:

| Range | When it runs |
|---|---|
| `cover` | from the first pixel entering to the last pixel leaving |
| `contain` | while the element is fully inside the viewport, or (if taller than the viewport) while it fully covers it. **For a tall sticky section, `contain 0% contain 100%` is exactly the sticky travel.** |
| `entry` / `exit` | while it enters / leaves |
| `entry-crossing` / `exit-crossing` | while it crosses the far / near edge |

Ranges combine: `animation-range: entry 10% entry 90%` (the reveal in
`motion-base.css`), `cover 0% cover 100%` (inner parallax). Ranges measure the
untransformed box, so animating `translate` on the subject does not move the
range (no feedback loop).

Use the `animation` shorthand with `linear` and `both`, and no duration
(scroll timelines use `auto`). Use `linear`: scroll is already the easing, and
a non-linear curve makes the motion run ahead of or behind the hand.

## 3. The `--p` contract

Most scenes need many children driven from one progress value. Do it once:
the scene publishes `--p` (0..1 over its sticky travel) and every child
computes its own state from it with `calc()`/`clamp()`.

```css
@property --p { syntax: '<number>'; inherits: true; initial-value: 0; }
@keyframes mk-progress { from { --p: 0; } to { --p: 1; } }

@supports (animation-timeline: view()) {
  html:not(.mk-js-scroll):not(.calm) [data-scene] {
    view-timeline: --scene block;
    animation: mk-progress linear both;
    animation-timeline: --scene;
    animation-range: contain 0% contain 100%;
  }
}
```

Without support, `motion-kit.js` writes the same `--p` inline from
`getBoundingClientRect()` once per frame while the scene is on screen. Tested:
at nine scroll positions both producers gave `--p` equal to the true sticky
progress (error 0.000) and identical child opacities (difference 0.000).

Why one value: the children's CSS is written once, the fallback cannot drift
from the native path, Calm can pin `--p: 1` (the finished state) in one line,
and a test can read one number.

Cost: a registered custom property animated by a timeline recalculates style
for the scene's subtree on the main thread each frame. For a scene of tens of
elements this is negligible (0 long frames at 6x CPU in the probe). For one
element that only needs transform/opacity, prefer a direct keyframe on that
element (`animation-timeline: --scene` from a descendant, or `view()`), which
the compositor can run.

## 4. Sticky scenes

```html
<section data-scene style="height:320vh">     <!-- 100vh stage + 220vh travel -->
  <div class="stage"> ...layers, copy... </div> <!-- position: sticky; top: 0; height: 100svh -->
</section>
```

- Travel = section height minus one viewport. Size it from the story, not a
  quota. Each beat needs roughly 0.3 to 0.6 screens to read.
- Use `overflow: clip` on the stage, not `hidden`: `hidden` makes a scroll
  container and breaks `position: sticky` for descendants.
- Use `svh` for the stage height so mobile browser bars do not resize it
  mid-scroll (`vh` first as the fallback line).
- The stage is on screen for one viewport before and after its pinned travel.
  Scrub media must map across that whole visible life or it sits frozen while
  sliding in and out. scroll-craft `references/devices.md` ("Clip time is not
  cue time") covers this; read it before building a scrubbed stage.
- Words that must be read sit still. Move the picture, not the paragraph.
- Never trap the scroll: no `scroll-snap` mandatory on long scenes, no wheel
  listeners that `preventDefault`. Keyboard, Page Down and screen readers must
  move through the page normally.

## 5. Parallax and dimensional layers

Depth comes from layers moving at **different** rates, with occlusion (the
near plane covers part of the far one). One plane moving is not parallax.

```css
.far  { translate: 0 calc(var(--p) * -4vh);  scale: calc(1.08 - var(--p) * .06); }
.mid  { translate: 0 calc(var(--p) * -14vh); }
.near { translate: 0 calc(var(--p) * -26vh); }
```

Tested: at p = 1 the mid plane had moved 112px and the near plane 208px.

- Keep differentials small. Large-rate parallax is the textbook vestibular
  trigger cited by WCAG 2.3.3. Calm removes it entirely.
- Use the individual `translate` / `scale` properties (or `transform`), and
  `will-change: translate, scale` only on the few planes that move all the
  time. (`will-change: transform` does not cover the individual properties.)
- Real layers need real cutouts (alpha) of real material. The production
  recipe (clean plates, contact anchors, type between planes) is in
  scroll-craft `references/hero-depth.md` and `devices.md` §6.
- A brief may forbid parallax (Rightway's designer brief bans Ken Burns and
  parallax on its film). The brief wins.

## 6. Crossfades and cuts

- **Crossfade** = picture B's opacity rises over a short window of `--p`:
  `opacity: clamp(0, (var(--p) - .30) / .15, 1)`. Keep the window short (10 to
  15% of the scene); a long crossfade is a muddy double exposure.
- **Hard cut** = a step at one point: `opacity: clamp(0, (var(--p) - .5) * 100000, 1)`.
  Tested: 0 at p .49, 1 at p .51, and it reverses exactly when scrolling up.
  Cuts suit changes of state (time of day, a new place). A tone behind text
  should cut, never blend: text on a half-blended ground fails contrast at
  some scroll position.
- **Cut on motion.** Hide a cut inside movement: end clip A on a pan, start
  clip B mid-pan in the same direction, or cut while a foreground plane
  crosses the frame. The eye follows the motion and skips the seam.
- With scrubbed footage, the cut belongs at a frame where both clips are
  moving the same way. Choose the in/out frames from the footage catalogue.

## 7. Kinetic type tied to scroll

Each line owns a window `[--a, --b]` of the scene:

```css
.line { display: block;
  --t: clamp(0, (var(--p) - var(--a)) / (var(--b) - var(--a)), 1);
  opacity: var(--t);
  translate: 0 calc((1 - var(--t)) * .5em); }
```
```html
<span class="line" style="--a:.05;--b:.20">Day one.</span>
```

- The text is real markup, in reading order, one heading. Screen readers get
  the whole sentence regardless of `--p`.
- Lines arrive; they do not leave while the reader may still be reading.
- Per-letter animation is almost always too much and breaks Tamil and other
  shaped scripts (conjuncts split). Animate lines or words.
- In Calm every line is fully visible (`--p: 1`).

## 8. Scroll-triggered (not scrubbed)

For UI that should play on a clock once it enters (a badge, a counter), use
Chrome 145's triggers, with an IntersectionObserver fallback that does the
same thing:

```css
@supports (timeline-trigger: --t view() entry 100% exit 0%) {
  html:not(.calm):not(.no-trigger) .badge {
    timeline-trigger: --t view() entry 100% exit 0%;
    trigger-scope: --t;
    animation: pop var(--dur-spring) var(--spring) both;
    animation-trigger: --t play-forwards play-backwards;
  }
}
```

Tested: opacity 0 before, 0.92 at 250ms after entering (it plays on time,
not scroll), 1 after, back to 0 after leaving. The IO fallback toggles a class
with a CSS transition and gave the same before/after states.

## 9. The JS fallback, done properly

`examples/motion-kit.js` (`MK.onProgress`) is the reference. The rules it
follows:

- One passive `scroll` listener that only sets a dirty flag; all reads and
  writes happen in one `requestAnimationFrame`.
- Only scenes near the viewport are measured (IntersectionObserver with a 25%
  margin). Off-screen scenes are parked.
- Skip writes when progress changed by less than 0.0005.
- Write a custom property or `transform`/`opacity`, never layout properties.
- Read all rects first, then write (no read-write interleaving across scenes).
- No smoothing library and no scroll hijacking. If the brief asks for "the
  frame follows the scroll exactly", write the exact value. If a lerp is
  wanted for scrubbed video, see scroll-craft `devices.md` ("The playhead is
  lerped").

## 10. Pitfalls

- `animation-timeline` before the `animation` shorthand is reset to `auto`.
  Always declare it after.
- A non-`auto` `animation-duration` breaks scroll timing.
- `scroll(nearest)` on an absolutely positioned element may find the wrong
  scroller (lookup walks the containing block chain). Use a named timeline.
- Named timelines are visible to descendants only; anything else needs
  `timeline-scope` on a common ancestor.
- Anything visible at page load must not have a scroll reveal (measured 0.40
  opacity at rest).
- A focused element inside a reveal must be visible at once:
  `[data-reveal]:focus-within` forces opacity 1 with `animation: none` and
  `transition: none` (tested; without `transition: none` the fallback path was
  still fading in when focus landed).
- `overflow: hidden` anywhere above a sticky stage kills the pin.
- Test with `?fallback=1` as well as natively: Safari and Firefox users may get
  the fallback.
