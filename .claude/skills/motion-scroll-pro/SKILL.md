---
name: motion-scroll-pro
description: >
  Professional animation and scroll effects for static HTML/CSS/vanilla-JS
  sites (no framework, no build step) that stay fast on cheap phones: CSS
  scroll()/view() timelines with a matching JS fallback, sticky scroll scenes,
  scrubbed image sequences and video, parallax layers, crossfades and cuts,
  kinetic type, cross-document View Transitions between pages, micro-interactions,
  easing and springs, timing and stagger, a designed reduced-motion "Calm"
  version (WCAG 2.2), performance (compositor-only, rAF, long frames, INP) and
  Playwright checks of motion. Use whenever a task adds, fixes, reviews or tests
  motion on a website: "animation", "scroll effect", "parallax", "page
  transition", "make it feel premium / smooth", "micro-interactions",
  "reduced motion", "janky", "scrub the video on scroll", "Awwwards-level".
  Pair with scroll-craft, which plans the scroll story.
---

# motion-scroll-pro

Motion on a professional site does three jobs only: **continuity** (this
became that), **feedback** (your hand was heard), **hierarchy** (look here,
then here). Everything else is cost: attention, bytes, battery, and nausea for
some visitors. This skill turns that rule into tested, copy-ready code for
static sites and a way to prove it works on a slow phone.

**Relationship to scroll-craft.** scroll-craft (`.claude/skills/scroll-craft/`)
decides the scroll story: journey, page grammar, devices per beat, the peak,
the signature move, asset generation, its own scroll engine (`--sc-p`), and a
contrast-checking screenshot harness. This skill does not repeat any of that.
It supplies the platform techniques (native timelines, View Transitions,
micro-interactions, Calm, performance, measurement) that any page, including a
scroll-craft page, is built from. On a scroll site, use both.

## When the brief has rules, the brief wins

Client briefs often ban things this skill would otherwise suggest (Rightway's
bans parallax, Ken Burns, easing on the walk, smooth-scroll libraries, and
section counters; it wants the frame to follow the scroll exactly). Read the
brief's motion rules first and record them at the top of the motion
inventory. Also: real material only for anything that moves (no stock, no
generated people), and motion never reveals a fact the brief has not
confirmed (no count-up of an unconfirmed number).

## Workflow

### 1. Write the motion inventory before any code

One row per moving thing: element, trigger, job, property, duration or scroll
range, easing, Calm version. Template and rules in
[references/principles.md](references/principles.md) §2. Each row must name its
job; a row with no job is deleted. One signature move per page; the rest is quiet.

### 2. Choose the technique per row

| Need | Technique | Read |
|---|---|---|
| Something tied to page progress | `animation-timeline: scroll()` | [scroll-driven.md](references/scroll-driven.md) §2 |
| Something tied to one element crossing the screen | `view()` + `animation-range` | scroll-driven.md §2 |
| A pinned scene whose parts change as you scroll | sticky stage + the `--p` contract | scroll-driven.md §3–4 |
| Depth | 2 to 4 layers at different rates, with occlusion | scroll-driven.md §5; scroll-craft `hero-depth.md` |
| Change of picture or state inside a scene | crossfade window or hard cut on `--p` | scroll-driven.md §6 |
| Headline that assembles with scroll | per-line windows on `--p` | scroll-driven.md §7 |
| UI that should play on a clock when it enters | `timeline-trigger` + IO fallback | scroll-driven.md §8 |
| Real footage under the hand | image sequence (default on phones) or dense-GOP video | [scrub-media.md](references/scrub-media.md) |
| Continuity between pages | cross-document View Transitions | [view-transitions.md](references/view-transitions.md) |
| Buttons, switches, menus, dialogs, lists | transitions, `@starting-style`, `linear()` springs | principles.md §4–6; `examples/micro.html` |
| Visitors who need less motion | Calm, designed per row | [reduced-motion.md](references/reduced-motion.md) |

Scrubbed (tied to scroll, reversible, no duration) is for things the hand
should control. Triggered (plays on a clock) is for UI. Never make a reveal
scrubbed: stopping mid-scroll leaves it half-transparent.

### 3. Build on the tested kit

Copy `examples/motion-kit.js` and `examples/motion-base.css` into the site
(about 13 KB together unminified, no dependencies) and retune the tokens.

```html
<head>
  <script src="motion-kit.js"></script>          <!-- classic, in head: sets .calm before first paint -->
  <link rel="stylesheet" href="motion-base.css">
</head>
```

Contracts the kit provides:

- `[data-scene]`: a tall section with a `.stage` child (sticky). It gets `--p`
  from 0 to 1 across its sticky travel: from a CSS view timeline where
  supported, from one rAF loop otherwise. Children compute their state with
  `calc()`/`clamp()` on `--p`. Tested: both producers give identical values.
- `[data-reveal]`: rises in with `view()`; IntersectionObserver fallback.
  Never on anything visible at page load.
- `html.calm`: OS reduced motion OR the site's own setting (`MK.setCalm(true |
  false | null)`, remembered). Every native rule is gated with
  `html:not(.calm)`.
- `MK.sequence(canvas, urls, scene)` and `MK.scrubVideo(video, scene)`:
  scrubbers that never show a blank frame and never pile up seeks.
- Test switches: `?fallback=1` (force the JS path), `?calm=1`, `?perf=1`
  (records long animation frames in `window.__loaf`).

Minimal scene:

```html
<section data-scene style="height:300vh" aria-labelledby="h">
  <div class="stage">
    <img class="far" src="..." alt="">  <img class="near" src="..." alt="">
    <h2 id="h"><span class="line" style="--a:.05;--b:.2">Day one.</span>
               <span class="line" style="--a:.4;--b:.55">Everything here is taller than me.</span></h2>
  </div>
</section>
<style>
  .near { translate: 0 calc(var(--p) * -20vh); }
  .line { display: block; --t: clamp(0, (var(--p) - var(--a)) / (var(--b) - var(--a)), 1);
          opacity: var(--t); translate: 0 calc((1 - var(--t)) * .5em); }
  .calm .near { translate: none; }
</style>
```

Page-to-page continuity, both pages:

```css
@view-transition { navigation: auto; }
header { view-transition-name: site-header; }
```

then name only the tapped element per navigation in `pageswap`/`pagereveal`
(`examples/vt/vt.js`).

Springs: `node scripts/spring.mjs <stiffness> <damping>` prints a matched
`--dur` and `linear()` pair. Damping ratio 1.0 (no overshoot) is the default for
professional UI.

### 4. Design Calm in the same pass

Calm is a second composition, not motion switched off: stills chosen per stop,
scenes unpinned and stacked, all text visible, cuts already made, a 160ms
crossfade between pages, colour-only feedback on controls, no motion assets
downloaded. Substitution table in
[reduced-motion.md](references/reduced-motion.md) §4. Save-Data, very short
screens and 200% zoom use the Calm layout too.

### 5. Hold the performance budget

Animate `transform`/`translate`/`scale`/`opacity` (and `clip-path` for wipes);
nothing that triggers layout on scroll. Passive scroll listener + one rAF.
Posters are the LCP and load first; motion assets load after `load`, near
their scene. Budgets for a cheap Android on 4G (LCP < 2.5 s, INP < 200 ms,
CLS < 0.05, no long frame over 100ms in a flick at 6x CPU, 400–700 KB per
scrubbed scene): [performance.md](references/performance.md).

### 6. Verify with numbers and pictures

```bash
node <skill>/scripts/serve.cjs --root <site> --port 4810 &
node <skill>/scripts/motion-probe.cjs --url http://127.0.0.1:4810/ --scene "#walk" --steps 12 \
     --out lab/probe --cpu 6 --width 360 --height 740
node <skill>/scripts/motion-probe.cjs --url http://127.0.0.1:4810/ --scene "#walk" --reduced --flick 0
```

Then **read `sheet.png`**. Numbers prove that frames advance; only the picture
shows that a caption is covering the film. Also assert computed values at
exact scroll positions, native vs `?fallback=1`, reversibility, Calm (no
animations, nothing hidden, no motion downloads) and View Transition pseudo
elements logged from `pagereveal`. Recipes:
[verify.md](references/verify.md). Finish with a keyboard pass and, before
launch, a real cheap phone.

### 7. Report

The motion inventory, which rows use native CSS vs fallback, the Calm
version, the probe numbers (motion share, dead/cut steps, long frames at 6x
CPU) for phone and laptop, what you read on the contact sheets, and what was
not verified (real phones, comfort walk).

## Hard rules

| Never | Instead |
|---|---|
| Motion with no job (continuity, feedback, hierarchy) | Delete it |
| The same fade-up on every section | One reveal style on headings at most, or none |
| A scroll reveal on content visible at load (sits at ~40% opacity) | No reveal above the fold |
| Animating width/height/top/left/margin on scroll, or `transition: all` | `transform`, `opacity`, `clip-path` |
| `animation-timeline` before the `animation` shorthand | Shorthand first, timeline after |
| Smooth-scroll / scroll-hijack libraries, `preventDefault` on wheel | Native scrolling; the page responds to it |
| `ease-in` or default `ease` on UI; UI durations over ~400ms | `--ease-out`, 120–260ms; exits shorter than entrances |
| Overshoot/bounce in Calm, parallax in Calm | ease-out, flat layers |
| Calm as `* { animation: none }` only | A designed Calm layout per row of the inventory |
| Downloading films/sequences in Calm or Save-Data | `data-src`, decided in JS |
| A sparse-GOP video for scrubbing | `-g 4` to `-g 8`, or an image sequence |
| Hiding the poster before a real frame is drawn | Swap only after draw / `requestVideoFrameCallback` |
| `view-transition-name` on every card | Name only the tapped element, per navigation |
| `pagereveal` listener in a deferred/module script | Classic script in `<head>` |
| Autoplaying motion over 5 s with no pause (WCAG 2.2.2) | A pause control, or no autoplay |
| Anything flashing more than 3 times a second, including fast scrubs | Check footage frame by frame |
| Per-letter animation of Tamil or other shaped scripts | Lines or words |
| Shipping on "it looked fine on my laptop" | motion-probe at 360x740, 6x CPU, and read the sheet |

## Files

- `references/principles.md`: jobs of motion, motion inventory, durations, easing, springs, choreography, micro-interactions, what reads as professional.
- `references/scroll-driven.md`: timelines, ranges, `--p` contract, sticky scenes, layers, crossfades/cuts, kinetic type, triggers, JS fallback, pitfalls.
- `references/scrub-media.md`: image sequence vs video, encode commands, loaders, budgets, failure modes.
- `references/view-transitions.md`: cross-document transitions for static multi-page sites.
- `references/reduced-motion.md`: WCAG 2.2, Calm triggers, substitutions, implementation, testing.
- `references/performance.md`: pipeline, safe properties, rAF, will-change, content-visibility, decode, LoAF, INP, budgets.
- `references/verify.md`: Playwright recipes and how to read the numbers.
- `references/sources.md`: primary sources (MDN, web.dev, Chrome, W3C, NN/g, Awwwards).
- `examples/`: tested pages, the kit, and `test-examples.cjs` (see `examples/README.md`).
- `scripts/`: `serve.cjs` (static server with Range), `pw.cjs` (Playwright helpers), `motion-probe.cjs`, `spring.mjs`.
