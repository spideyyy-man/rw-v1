# Sources

Checked November 2026. Browser support moves fast: re-check the support tables
(MDN, Chrome's docs, caniuse) at build time, especially Firefox for scroll-driven
animations and cross-document View Transitions.

## Scroll-driven and scroll-triggered animation
- MDN, `animation-timeline` (syntax, shorthand-reset note, "Baseline 2026, newly available"): https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline
- Chrome for Developers, "Animate elements on scroll with Scroll-driven animations" (support table: Chrome 115, Safari 26, Firefox 159; ranges; `timeline-scope`; pitfalls; JS `ScrollTimeline`/`ViewTimeline`): https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- Chrome for Developers, "Scroll-triggered animations" (Chrome 145; `timeline-trigger`, `animation-trigger`, `trigger-scope`): https://developer.chrome.com/blog/scroll-triggered-animations
- Chrome 146 release notes (scroll-triggered animations, `trigger-scope`): https://developer.chrome.com/release-notes/146

## View Transitions
- Chrome for Developers, "Cross-document view transitions for multi-page applications" (opt-in, `pageswap`/`pagereveal`, types, render blocking, 4 s timeout, support table): https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- MDN, `@view-transition` (`navigation`, `types` descriptors): https://developer.mozilla.org/en-US/docs/Web/CSS/@view-transition
- Piccalilli, "Start implementing view transitions on your websites today" (reduced-motion handling of names): https://piccalil.li/blog/start-implementing-view-transitions-on-your-websites-today/

## Easing, timing, principles
- Nielsen Norman Group, "Executing UX Animations: Duration and Motion Characteristics" (100 to 500ms, ease-out, entrances vs exits, "far more common for animations to be too long"): https://www.nngroup.com/articles/animation-duration/
- Chrome for Developers, "Creating complex animation curves in CSS with the linear() easing function" (support, springs/bounce, generator tools): https://developer.chrome.com/docs/css-ui/css-linear-easing-function
- Material Design 3, "Easing and duration" (token approach to motion): https://m3.material.io/styles/motion/easing-and-duration/tokens-specs
- Awwwards, evaluation system (Site of the Day: design 40%, usability 30%, creativity 20%, content 10%): https://www.awwwards.com/about-evaluation/

## Accessibility
- W3C, Understanding SC 2.3.3 Animation from Interactions (vestibular disorders, parallax, techniques C39, SCR40): https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- W3C, Understanding SC 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- web.dev, "prefers-reduced-motion: Sometimes less movement is more" (no-preference opt-in pattern, JS `change` listener, conditional loading): https://web.dev/articles/prefers-reduced-motion

## Performance
- web.dev, "How to create high-performance CSS animations" (compositor properties, `will-change`, DevTools checks): https://web.dev/articles/animations-guide
- web.dev, "content-visibility: the new CSS property that boosts your rendering performance" (7x render gain, `contain-intrinsic-size: auto`, Baseline Sept 2025): https://web.dev/articles/content-visibility
- MDN, `HTMLImageElement.decode()`: https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode
- Chrome for Developers, "Long Animation Frames API" (50ms threshold, `blockingDuration`, `scripts` attribution, Chrome 123): https://developer.chrome.com/docs/web-platform/long-animation-frames
- web.dev, "Interaction to Next Paint (INP)" (200 / 500ms thresholds, scroll not counted): https://web.dev/articles/inp

## Scrubbed media
- Developer write-ups agreeing that dense or all-intra GOP is what makes video seekable, and that image sequences on canvas avoid async seeks (no benchmarks; the numbers in `scrub-media.md` are this skill's own measurements):
  - https://www.hontran.dev/blog/scroll-scrubbed-video-stutters-fix
  - https://github.com/steveharrison/scroll-video
  - https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6
- scroll-craft (this repo, `.claude/skills/scroll-craft/references/assets.md`, "Encoding"): dense-GOP encode script and size expectations.
