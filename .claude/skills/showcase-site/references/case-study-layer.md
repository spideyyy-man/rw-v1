# The "how it was made" layer

A showcase site has two audiences on one URL. The parent wants the phone number. The juror
and the prospect want to know why the site is good. This layer serves the second without
costing the first anything.

## Two forms, use both

| | In-site layer (`?case=1`) | Case-study page on your own studio site |
|---|---|---|
| Where | The client's live site | `yourstudio.com/work/<client>` |
| Shows | Numbered notes pinned to the real page + live measured numbers | The story: brief, idea, process, results, film |
| Good for | Live demos, award juries, proving it is real | Pitching, search, sending a link to a prospect |
| Risk | Must never leak into the real visit | Must stay true when the client's site changes |
| Owner | Lives in the client's repo with their permission | Yours |

Lead with the studio page in a pitch; open the live `?case=1` link during the demo.

## The in-site layer: rules

1. **Off by default, zero cost when off.** An 8-line inline loader in `<head>` checks for
   `?case=1` (or a session flag set by it) and only then imports `/case/case.js`. A normal
   visit downloads nothing from `/case/`. (Test: "case: normal visit downloads nothing".)
2. **Notes live outside the markup.** `case-notes.json` holds `{ page, selector, kind, title,
   body }`. The site's own HTML gets no extra attributes, so the client's pages stay theirs.
3. **Not indexed.** Every page already has a canonical URL without the query string, so
   `?case=1` is a duplicate of the canonical page. Keep `/case/` out of `sitemap.xml`.
4. **Removable without breaking anything.** Delete `/case/` and `?case=1` fails silently
   (the loader has `.catch`). (Test: "case: with /case/ removed, … fails silently".)
5. **Measured, not claimed.** The panel shows LCP, CLS, page weight and script weight measured
   in the viewer's browser right now, excluding the layer's own files. A prospect trusts a
   number they watched appear on their own phone. Label it honestly: "Measured now, in this
   browser."
6. **Accessible.** Pins are `<button>`s with names ("Case note 2: Real text, not text in a
   picture") that open native popovers (Escape closes them). The panel is a `<details>` the
   viewer can collapse so no pin stays covered. (Tests: the "case:" checks.)
7. **Exit is always visible**, and the mode stays on across pages in the tab (session flag),
   so a juror can walk the whole site with notes.
8. **Never shows review content.** Case mode and review mode are different things. Case notes
   speak about decisions; they never reveal unconfirmed facts, review-only pictures,
   recordings awaiting approval, or the school's to-do list.
9. **Hidden in print**, and kept out of every capture of the real site unless the capture is
   meant to show the notes.

## Writing the notes

Write for a school owner, not a developer. One idea per note, two sentences at most, about
what a parent gets, then how.

| Kind | Good note | Bad note |
|---|---|---|
| Idea | "The home page is one walk at a child's height. Every picture is the school's own film, dated." | "Lerped scroll-scrub of an image sequence" |
| Use | "Call and WhatsApp stay in the same place on every page." | "Sticky CTA component" |
| Access | "Calm mode shows the same story as still pictures for people who get motion sick." | "prefers-reduced-motion support" |
| Craft | "Headings are real text, so they translate into Tamil and stay sharp." | "Semantic HTML" |
| Honesty | "Each picture says when it was filmed, so nothing old pretends to be new." | (none) |
| Speed | "The first picture appears before anything else loads." | "LCP optimised" |

Aim for five to eight notes on the home page and one or two per key inner page. Pin each
note to the element it explains. The `kind` labels become the vocabulary of your pitch.

## Porting it to a real site

1. Copy `examples/site/case/` to the site root as `/case/`.
2. Paste the loader `<script>` from `examples/site/index.html` into every page's `<head>`,
   after any existing mode switches (v4 already has `?review=1` and `?lang=ta`: case mode
   must not change either).
3. Write `case-notes.json` with real selectors from the site. Check each selector exists on
   each page and in Tamil.
4. Run the "case:" checks from `examples/test/run-tests.cjs` against the real site (change `B`
   and the expected pin counts).
5. Get the client's written OK for the credit line before it goes live
   ([legal-ethics.md](legal-ethics.md)).

On v4 the layer must also be checked with Calm mode, Save data, `?lang=ta` and the walk
pinned at each stop: a pin attached to an element inside a pinned stage moves with it,
because the layer re-measures on resize and body size changes, but if a target is
transformed by scroll every frame, pin it to its stable parent instead.

## The studio case-study page

A plain, fast page on your own site. Structure:

1. **The sentence.** "It's the school site where you grow up from LKG to Class X as you
   scroll." Under it, the 10 to 20 second film (poster first, plays on tap, muted, captioned).
2. **The brief in the client's words.** What they asked for and what they could not have:
   real footage only, cheap phones on 4G, two languages, children's privacy.
3. **The idea and why it fits this school.** One paragraph.
4. **Three decisions**, each with a before/after still and one line: what changed, why.
5. **The parent's path.** A phone recording of: home → which class → WhatsApp, in under
   15 seconds.
6. **Proof.** Measured numbers with the date, device and tool. Field data once live.
   Accessibility: what was tested and how.
7. **What the client said**, only as a real quote with permission. Otherwise leave it out.
8. **Credits and permissions.** "Footage: the school's own films. Shown with the school's
   permission."
9. **One action**: "Ask about a site like this", to WhatsApp or a short form.

Keep the page under 1 MB on first load. It is a sales page; it should prove the craft it
describes.
