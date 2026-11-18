# Examples: tested in Chrome

Every pattern the skill recommends lives here as a small page, and
`test-examples.cjs` checks it numerically in real Chrome through Playwright.

```bash
node test-examples.cjs          # 47 checks; writes TEST-RESULTS.json; exit code 0 = all passed
```

Last run: Chrome 156.0.8078.49 (headless, Windows 11), 47/47 passed, three
consecutive runs. Media in `media/` is a synthetic ffmpeg test pattern (no real
people), so the folder is safe to reuse for any client.

| File | What it shows | What the test proves |
|---|---|---|
| `motion-kit.js` | Calm switch (OS + site setting, set before first paint), `--p` producer for browsers without timelines, rAF progress loop, image-sequence and video scrubbers, LoAF recorder | exercised by every page below |
| `motion-base.css` | easing/duration/spring tokens, the `--p` contract on a CSS view timeline, reveal with fallback, Calm layout, focus-safe reveals | as above |
| `scroll-timelines.html` | `scroll()` progress bar, `view()` reveals, inner parallax, Chrome 145 scroll-triggered badge with IO fallback | progress scaleX = 0 / 0.5 / 1 at top / middle / bottom (native and fallback); reveal hidden while entering and 1.0 once in; a focused link inside a reveal is fully visible; badge 0 before, plays on a clock (0.92 at 250ms), 1 after, 0 after leaving (native trigger and IO fallback); Calm has zero animations and no decorative bar |
| `sticky-scene.html` | 320vh sticky scene: three layers at different rates, crossfade, hard cut, kinetic lines, all from `--p` | `--p` equals true sticky progress at 9 positions (error 0.000) on both the CSS-timeline and JS paths; the two paths give identical line opacities; tone cuts between p .49 and .51; lines arrive in their windows; mid plane moves 112px, near 208px; scrolling back reproduces the identical state; OS reduced motion gives an unpinned 1-screen section with all lines visible and zero animations |
| `minimal-scene.html` | the snippet printed in SKILL.md, verbatim | lines arrive in order and the near layer moves 0 to -160px (native and fallback); Calm leaves the layer at rest with both lines visible |
| `scrub-sequence.html` | 48-frame WebP sequence on canvas, coarse-to-fine loading, poster as LCP | poster finishes before the first frame request; drawn frame = round(p x 47) at 5 positions and reverses; poster replaced only after a real draw; no long animation frame in a 30-notch wheel flick at 6x CPU; Calm fetches zero frames |
| `scrub-video.html` | `<video>` scrubbing with seek coalescing; `?src=dense` (`-g 2`) vs `?src=sparse` (`-g 240`) | after 21 jumpy positions at 4x CPU, currentTime matches the scroll within 2ms for both; median seek 4ms dense vs 13 to 17ms sparse (tiny 640x360 clip; real 1080p gaps are larger) |
| `micro.html` | press, spring switch, animated `<details>`, `@starting-style` dialog, capped stagger, site Calm switch with status message | stagger delays 0 to 270ms capped at 6 steps; switch uses `linear()`; dialog mid-transition at 60ms and opaque by 460ms; dialog still displayed while fading out (allow-discrete); `<details>` height grows 65 → 108 → 128px; Calm switch sets the class, is remembered across reload, swaps list travel for a fade, announces "Calm mode on" |
| `vt/index.html`, `vt/detail.html`, `vt/vt.css`, `vt/vt.js` | cross-document View Transitions: persistent header, sliding content with direction types, thumbnail → hero morph named per navigation, speculation-rules prerender, Calm crossfade | index → detail: transition ran, type `forwards`, `::view-transition-group(hero)` present; detail → index: type `backwards`, hero morphs back; browser Back transitions; Calm: only the root crossfade (no types, no hero, no content slide) |

Also run by hand with `../scripts/motion-probe.cjs`: `sticky-scene.html`
(motion share 0.42, no dead steps, 0 long frames at 6x CPU),
`scrub-sequence.html` (change 43 to 48% per step, 0 long frames),
`scrub-video.html` at 360x740 (0 long frames), and `sticky-scene.html`
with `--reduced` (no sticky travel, reported as expected). The contact sheets
were read, which is how a caption plate covering the whole canvas was found and
fixed (the numeric checks had all passed).

Not tested here: Safari and Firefox (the fallback paths were tested in Chrome
by forcing them with `?fallback=1`), real phones, iOS video behaviour.
