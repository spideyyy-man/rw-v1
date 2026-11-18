# Calm: a designed reduced-motion version

Calm is not "animations off". It is a second composition of the same page that
tells the same story with stills, cuts and fades. A parent who gets motion
sickness, someone on a slow phone, and a screen-reader user should all get a
page that looks finished and intentional.

## Contents
1. What the standards require
2. Who it is for, and what triggers them
3. How Calm turns on
4. Substitutions: what each kind of motion becomes
5. Implementation
6. Testing Calm

---

## 1. What the standards require

| WCAG 2.2 | Level | What it means for motion |
|---|---|---|
| 2.2.2 Pause, Stop, Hide | A | Anything that moves, blinks or scrolls by itself, starts automatically, lasts more than 5 seconds and sits beside other content needs a way to pause, stop or hide it. (Autoplaying background video, carousels, marquees.) |
| 2.3.1 Three Flashes or Below Threshold | A | Nothing flashes more than three times in any one second. Check scrubbed footage too: a fast flick through stage lights or a camera flash can flash. |
| 2.3.3 Animation from Interactions | AAA | Motion triggered by interaction (including scrolling) can be disabled unless essential. Parallax is the named example. Colour and opacity changes that do not change size, shape or position are not motion animation. |

A school or public-service site should treat 2.3.3 as required in practice:
the scroll walk is interaction-triggered motion, so a Calm version is how the
site honours it. Sufficient techniques: C39 (CSS `prefers-reduced-motion`),
SCR40 (the same query in JS), and a user setting that prevents animation.

## 2. Who it is for

Vestibular disorders (dizziness, nausea, migraine), attention and reading
difficulties, older visitors, anyone on a slow device. The strongest triggers:

- Large movements, especially whole-screen movement and zoom.
- Movement at a different speed from the scroll (parallax, scroll-jacking).
- Spinning, bouncing, and movement in peripheral vision.
- Motion that continues after the input stops.

Opacity, colour, and small fades are generally tolerated.

## 3. How Calm turns on

Three inputs, one class on `<html>`:

1. The OS setting: `prefers-reduced-motion: reduce`.
2. A visible site setting (Rightway: Reading settings, "Calm"). Remembered in
   `localStorage`, overrides the OS both ways, and settable back to "follow my
   device". Many people never find the OS setting.
3. Conditions where motion would fail anyway: Save-Data, very short screens
   (height under ~500px or zoom 200%+), and layouts where the moving picture
   would shrink below a useful size. These use the Calm layout without
   claiming the visitor asked for it.

The class must be set **before first paint** by a classic script in `<head>`
(`motion-kit.js` does this), or the page flashes motion and then removes it.
Listen for `change` on the media query so switching the OS setting applies
live.

```js
var mq = matchMedia('(prefers-reduced-motion: reduce)');
function apply() {
  var s = localStorage.getItem('motion-pref');          // 'calm' | 'full' | null
  var calm = s === 'calm' ? true : s === 'full' ? false : mq.matches;
  document.documentElement.classList.toggle('calm', calm);
}
apply(); mq.addEventListener('change', apply);
```

Why a class and not only `@media (prefers-reduced-motion)`: the site setting
needs the same switch, and JS (scrubbers, View Transition naming) reads it too.
Native CSS rules are gated with `html:not(.calm)` so one place decides.

## 4. Substitutions

| Motion in the full version | Calm version |
|---|---|
| Scrubbed walk / film | One chosen still per stop (the most informative frame, not frame 0), each with its caption; stops become normal stacked sections |
| Sticky pinned scene | Unpinned; every beat shown in order; `--p: 1` (finished state) |
| Parallax layers | Flat composition, layers at rest; keep the depth in the static image (overlap, occlusion) |
| Kinetic type | All lines visible at once |
| Crossfade between pictures | Both pictures side by side, or the second only |
| Hard cut of a tone behind text | Each section has its final tone |
| Scroll reveal | Content simply present |
| Scroll-triggered pop / counter | Final state, no count-up |
| Page-to-page morph and slide | 160ms root crossfade only |
| Spring / bounce on controls | Short colour or opacity change, no overshoot |
| Press scale | Colour change only |
| Height animation on disclosure | Opacity only, or instant |
| Autoplaying loop | Not autoplayed; a play button if it is content |
| Smooth scroll-to-anchor | Instant jump, focus moved to the target heading |

Keep: focus rings, colour changes on state, opacity under ~200ms, progress
information (as text or a static indicator).

## 5. Implementation

```css
/* motion is added for full mode only... */
@supports (animation-timeline: view()) {
  html:not(.calm) [data-reveal] { animation: mk-rise linear both; animation-timeline: view(); animation-range: entry 10% entry 90%; }
}
/* ...and Calm gets its own designed layout, not just "none" */
.calm [data-scene] { --p: 1; height: auto !important; }
.calm [data-scene] > .stage { position: relative; height: auto; }
```

- JS motion checks `MK.calm` before starting, and listens for `mk:calm` to
  stop when Calm switches on mid-visit.
- Calm must not download motion assets (sequences, videos): use `data-src` and
  decide in JS. Tested: zero sequence frames requested in Calm.
- `scroll-behavior: smooth` only under `html:not(.calm)`.
- Do not use the "kill all animation" snippet
  (`* { animation-duration: 0.01ms !important }`) as the Calm design. It is a
  safety net at most; it also kills the fades that carry state and can freeze
  half-finished states.

## 6. Testing Calm

- Playwright: `browser.newContext({ reducedMotion: 'reduce' })` or
  `page.emulateMedia({ reducedMotion: 'reduce' })`, plus the site switch
  (`?calm=1` in the examples, or `localStorage`).
- Assert: `document.getAnimations().length === 0` after load (or only opacity),
  pinned stages are `position: relative`, every line/beat has opacity 1, no
  motion assets were requested, and the page is shorter (tested: a 320vh scene
  became 1 screen).
- Screenshot Calm on phone and laptop and read the screenshots: it must look
  designed (spacing, captions, order), not like the full page with broken bits.
- `scripts/motion-probe.cjs --reduced` reports when a scene has no sticky
  travel (expected in Calm).
- Before launch, a comfort walk with a real person who is motion-sensitive.
