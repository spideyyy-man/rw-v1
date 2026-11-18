---
name: showcase-site
description: >
  Make a client website award-level and use it to win more clients. Covers what juries
  score (Awwwards, CSSDA, FWA), the one idea that makes a site remembered, professional
  polish (first paint, page transitions, cursor/hover/focus, sound off, designed 404,
  WhatsApp/Open Graph share cards, favicons, print, structured data), a ?case=1 "how it
  was made" layer real visitors never load, 60 fps screen captures, a pitch page and
  one-minute demo, and the permission and children's-privacy checks before showing a
  client's site publicly. Static HTML/CSS/vanilla JS, tested code. Use whenever the user
  wants a site "award winning", "Awwwards level", "professional", a "portfolio piece" or
  "showcase", to "attract clients", or asks for a case study, pitch, demo video, screen
  recording, share preview, favicon or 404 page, or how to present or sell a site they
  built. Pairs with scroll-craft, which builds the scroll experience itself.
---

# showcase-site

A showcase site has two audiences on one URL. **The client's customer** (for a school, a
parent who wants the phone number, today, on a cheap phone) and **the judge or prospect**
(who wants to see something they have not seen, done properly). Award juries weight design
and usability at 70% together ([judging.md](references/judging.md)), and Nielsen Norman Group found that
task-oriented visitors lose patience with scroll experiences fastest. So the rule that
everything here follows:

**The showcase never costs the customer anything.** The idea is in the page; the polish is
in every page; the explanation is in a layer that loads only when asked for.

## What this skill adds to scroll-craft

scroll-craft builds the experience: brief, grammar, feeling curve, peak, signature move,
devices, taste floor, scroll verification. Use it for that and do not repeat it here.

This skill covers what turns a good build into a professional, presentable, sellable one:

| Need | Read |
|---|---|
| What juries score; self-scoring; why scroll sites lose on usability; finding the one idea | [references/judging.md](references/judging.md) |
| The professional details, with tested code | [references/polish.md](references/polish.md) |
| The `?case=1` notes layer and the studio case-study page | [references/case-study-layer.md](references/case-study-layer.md) |
| 60 fps films, phone recordings, before/after, safe edits | [references/capture.md](references/capture.md) |
| Pitch page, one-minute demo, objections, follow-up | [references/pitch.md](references/pitch.md) |
| Client permission, children's pictures, faith content, footage provenance | [references/legal-ethics.md](references/legal-ethics.md) |
| Citations | [references/sources.md](references/sources.md) |
| Tested code and tools | [examples/README.md](examples/README.md) |

## Workflow

Do the steps in order. Each produces something you can show.

### 1. Read the client's rules first

Before changing or showing anything, read the project's brief, decisions log and any
"never" list. For Rightway these are `D:\RW\v4\README.md`, `D:\RW\v4\CONTRACT.md`,
`D:\RW\v4\assets\real\AUDIT.md`, and `D:\RW\rightway-media-library\reports\02_decisions_log.md`
and `05_designer_brief.md` (§9 states, §10 WCAG and budgets). Write down the non-negotiables
(real footage only, confirmed facts only, children's privacy, faith content with care,
WCAG 2.2 AA, cheap Android on 4G, two languages, Calm mode, static hosting). Every later
step is checked against that list. If a showcase idea breaks one, the idea loses.

### 2. Say the idea in one sentence

"It's the site where ___." The blank is an experience a customer can repeat to another
customer, not an effect. Rightway: "the school site where you grow up from LKG to Class X as
you scroll, through the school's own films." If the sentence needs "parallax", "3D" or
"animation", the idea is not there yet. Find it with the four questions in
[judging.md §4](references/judging.md); build it with scroll-craft (feel.md for the peak and
ending, uniqueness.md for structure and signature move).

### 3. Score it like a jury

Fill the self-score table in [judging.md §2](references/judging.md) at 1366 x 768 and
390 x 844, with evidence for every score. Anything under 7 is the next task. Check the
"first minute" list in §5: juries open DevTools and try a phone before they read anything.

### 4. Polish pass

Work through [polish.md](references/polish.md) and its release checklist (§13). Port the
patterns from `examples/site/` into the real site and re-run the matching checks from
`examples/test/run-tests.cjs` against it (change the base URL and selectors). The fast
wins on most client sites, all tested:

- LCP still as `<img width height fetchpriority="high">`, no loader, no lazy on it.
- `scroll-padding` for sticky header and bottom bar; 3px `:focus-visible` ring.
- Native cursors, hover only under `(hover: hover) and (pointer: fine)`, press feedback.
- Sound off by default, nothing downloaded until pressed.
- A designed 404 with a real 404 status, top tasks and a typo suggestion.
- Share card 1200 x 630 under 300 KB with no child's face (`tools/make-share-card.cjs`).
- Favicon set from one SVG (`tools/make-icons.cjs`).
- Cross-document view transitions under `prefers-reduced-motion: no-preference`;
  speculation rules (not on heavy pages on phones).
- Print stylesheet, JSON-LD with confirmed facts only.

### 5. Add the case-study layer

Copy `examples/site/case/` and the head loader, write `case-notes.json` for the real pages
(five to eight notes on home, plain words for a business owner), and run the "case:" checks.
Rules and porting steps: [case-study-layer.md](references/case-study-layer.md). Then draft the
studio case-study page from the same notes.

### 6. Capture it

Make the films in [capture.md §1](references/capture.md) with `tools/capture.cjs`
(frame-stepped, 60 fps, H.264 `yuv420p`), then record the parent's path on a real cheap
Android phone. Read a contact sheet of every film. Run the pre-send checklist in §6.

### 7. Pass the permission and privacy gate

Nothing leaves your computer until [legal-ethics.md §8](references/legal-ethics.md) passes:
written client permission for each use, no identifiable child in anything outside the
client's own site (the school's consent covers its website, not your marketing; India's
DPDP Act needs verifiable parental consent for under-18s), no faith audio, no footage from
downloaded YouTube copies, only confirmed facts.

### 8. Pitch

Build the studio pitch page and rehearse the one-minute demo in
[pitch.md](references/pitch.md). Lead with the method (one point of view, own footage dated,
customer's job one tap away, built for real phones, two languages, confirmed facts only),
then the film, then the live site with `?case=1`.

## Tools (all in `examples/tools/`, all tested)

```bash
node examples/tools/serve.cjs --root <site> --port 4900          # static + real 404s
node examples/tools/make-icons.cjs <mark.svg> <site>             # ico, 180, 192, 512
node examples/tools/make-share-card.cjs --img <still> --title "<name>" --line "<town · classes>" --out <site>/img/share-card.jpg
node examples/tools/capture.cjs --url <url> --out film.mp4 [--mobile] [--reduced] [--from 0 --to 0.25 --seconds 10]
node examples/test/run-tests.cjs                                  # 46 checks on the example site
```

Env: `PLAYWRIGHT_CORE` (default `D:/RW/v2/node_modules/playwright-core`), `CHROME_PATH`
(default Chrome on Windows). ffmpeg on PATH.

## Hard rules

| Never | Instead |
|---|---|
| Let the showcase slow the customer's task | Quick actions fixed on every page; "Skip the walk"; inner pages scroll normally |
| Hijack scroll speed or direction | Scroll-linked motion at the hand's speed (NN/g, judging.md §3) |
| A page loader or percentage counter | A real still painted at once; footage swaps in silently |
| Custom cursor images | Native cursors used correctly (polish.md §3) |
| Sound that starts by itself, or faith audio in any film | Off by default; opt-in listening items only on the client's site |
| The host's raw 404, a blank share preview, no favicon | polish.md §6 to §8 |
| A child's face on a share card, thumbnail or showreel | Building, corridor, wide or from-behind shots; blur if one slips in |
| Case notes or pitch lines that state unconfirmed facts | Only what the client confirmed; no number without a measurement |
| Claiming "smooth on cheap phones" from a frame-stepped film | Pair it with a real-device recording |
| Showing the client's site anywhere without written permission | Ask per use (legal-ethics.md §1) |
| Public use of footage cut from downloaded YouTube copies | Replace with the client's originals first |
| Review mode, drafts or to-do lists in any capture | Public mode only |
| Repeating the last client's point of view | The method repeats; the idea must not (scroll-craft fingerprint gate) |

## Applying it to Rightway now

Observed on the live v4 prototype (http://localhost:4800/, 5 Nov 2026, desktop 1366 x 768):

- **Strong already:** the idea and its sentence; dated plates on every picture; quick
  actions bar; "Skip the walk"; Calm mode and Save data; review mode keeps unconfirmed items
  hidden; a print stylesheet exists; real meta description; Open Graph title and description.
- **Missing polish:** `<link rel="icon" href="data:,">` (no icon at all); no `og:image`,
  `og:url` or twitter card, so WhatsApp shares show no picture; there is no `404.html`, so
  unknown URLs get the server's bare "not found"; no JSON-LD; no view transitions between
  the 14 pages.
- **Capture finding:** a 60 fps frame-stepped film of the first 12% of the walk had 71
  distinct frames of 216, because the clips then had about 32 frames each. A denser
  re-cut is in progress elsewhere; capture the showreel after it lands.
- **Before showing it to other schools:** it is a prototype; the footage is from YouTube
  downloads to be replaced with originals; written consent is still pending; the Tamil is a
  draft. Until those are resolved, show it privately, in public mode, using child-free
  stretches (drone, corridor, gate from behind, hall entrance), and say it is a prototype.

Do not edit v4 files from this skill's workflow unless the user asks; another workflow may
be editing them. Propose changes as a list with the tested pattern for each.

## Report

When you use this skill, end with: the one-sentence idea; the self-score table with
evidence; which polish items were added and which tests pass on the real site; the case
notes written; the films made (paths, sizes, distinct-frame counts); the permission and
privacy gate result, item by item; and what you could not verify (real devices, field
data, client permissions not yet given).
