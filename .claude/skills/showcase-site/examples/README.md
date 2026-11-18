# Examples: tested, copy-ready

Everything here ran in real Chrome (156.0.8078.49) through playwright-core 1.64.1, with
ffmpeg 9.0.2, on Windows 11, 5 November 2026.

```bash
node test/run-tests.cjs          # 46 checks, about 30 s; writes test/results.json, case-on.png, case-off.png
```

Env (optional): `PLAYWRIGHT_CORE` (default `D:/RW/v2/node_modules/playwright-core`),
`CHROME_PATH` (default `C:/Program Files/Google/Chrome/Application/chrome.exe`).
`ffmpeg` must be on PATH for the tools.

## site/ (a tiny static site that uses every pattern)

| File | Pattern |
|---|---|
| `index.html` | Head block: title/description/canonical, Open Graph + twitter card, icons + manifest + theme-color, speculation rules, JSON-LD `School`, case-mode loader. LCP `<img>` with width/height/fetchpriority. Sticky header, skip link, quick actions, sound button, print-only line |
| `next.html` | Second page (view transition and prerender target; case mode across pages) |
| `404.html` | Designed 404: header, top tasks, Tamil line, typo suggestion, noindex, absolute paths |
| `css/polish.css` | Focus + scroll-padding, cursors, hover gating, press feedback, browser surfaces, view transitions under no-preference, reduced motion, print |
| `js/polish.js` | Sound off by default and lazy; Save-Data flag |
| `case/` | `?case=1` layer: `case.js`, `case.css`, `case-notes.json` |
| `favicon.svg` + generated `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `manifest.webmanifest` | Icon set |
| `img/hero.jpg`, `img/tone.mp3`, `img/share-card.jpg` | Generated test fixtures (flat gradient, sine tone), not client material |

## tools/

| Tool | What it does | Tested on |
|---|---|---|
| `serve.cjs` | Static server; unknown paths get `/404.html` with status 404, like Netlify/Cloudflare/GitHub Pages | The test suite |
| `make-icons.cjs mark.svg out/` | favicon.ico (32), apple-touch-icon (180, solid bg), icon-192, icon-512 from one SVG | `site/favicon.svg` → 4 files, verified sizes with ffprobe, looked at the 180 px PNG |
| `make-share-card.cjs --img --title --line --out` | 1200x630 JPEG share card from a real still, title fitted, quality lowered until under `--max` KB (default 300) | Rightway drone still → 118 KB; first version let "Matriculation" overflow, fixed with `minmax(0,1fr)` + fit loop |
| `capture.cjs --url --out` | Frame-stepped 60 fps MP4 of a scroll range (desktop, `--mobile`, `--reduced`) | Demo site (144 frames) and Rightway v4 home walk (216 frames, 1280x720, `yuv420p`, `color_range=tv`); contact sheet read |

## What the 46 checks cover

404 (status at depth, styled, top tasks, noindex, typo suggestion) · share card (4 required
OG properties, absolute https image, width/height/alt + twitter card, file 1200x630 under
300 KB) · structured data · icons and manifest resolve · LCP is the hero img with
fetchpriority and no lazy · CLS 0 · focus (Tab/Shift+Tab walk, 3px ring, link parked under
the sticky header gets scrolled clear, fragment jump clears the header, **control: without
scroll-padding both fail**, mouse click shows no ring) · cursors · hover media on desktop vs
phone · sound (not downloaded on load, aria-pressed, on/off) · print (hidden chrome,
print-only line, tel: printed, PDF renders) · view transition runs, and is skipped under
reduced motion · speculation rules fire on hover (prefetch Ready) · case layer (nothing
loaded normally, pins per page, accessible names, popover opens and Escape closes, measured
numbers, collapsed panel covers no pin, canonical clean, persists across pages, Exit,
fails silently if `/case/` is deleted).

## Things the tests taught (kept in the references)

- Chrome refuses to prerender under automation (`PrerenderingDisabledByDevTools`), so the
  speculation test reads Chrome's preload log over CDP instead of `activationStart`.
- A plain Tab walk never shows the sticky-header focus bug; you have to park a link under
  the header. The control check proves the fix is what makes it pass.
- LCP can report the heading first and the image later; read the last candidate.
- Full-range JPEG frames make `yuvj420p` video; convert to `yuv420p` with `out_range=tv`.
