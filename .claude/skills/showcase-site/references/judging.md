# What juries score, and what makes a site remembered

Read this when planning a site you want to enter for an award or show to win clients.
Sources are numbered in [sources.md](sources.md). Where a number comes only from a
third party, it says so.

## 1. The three juries that matter

### Awwwards (the one prospects have heard of)

Official evaluation page [S1]:

| Criterion | Weight | What it means in practice |
|---|---|---|
| Design | 40% | Composition, type, colour, image quality, consistency across every page, not just the hero |
| Usability | 30% | Can a stranger find and do things; mobile; speed; nothing broken |
| Creativity | 20% | An idea they have not seen; a structure or interaction that belongs to this site |
| Content | 10% | Real, specific, well-written content; no lorem, no stock |

- At least 18 jury members score each site; the 3 scores furthest from the average are
  dropped [S1].
- **Honorable Mention** at a jury score of 6.5 or more. **Site of the Day** goes to the
  highest scorer of the day. **Developer Award** goes to SOTD sites scored above 7 by a
  separate developer jury [S1].
- The developer jury's categories, as shown on Awwwards pages (third-party summary, not the
  official guideline text) [S2]: WPO (performance), responsive design, semantics/SEO,
  markup/metadata, animations/transitions, accessibility.

Design plus usability is 70% of the score. A creative idea on a site that is slow, broken on
phones or hard to use loses to a plainer site that works. That is good news for a school
site: the things parents need are the things juries reward.

### CSS Design Awards

Scores three things: **UI** (aesthetics and effects), **UX** (experience and function),
**Innovation** (new design and development ideas), with a jury and a separate public vote [S3].
Submission is a paid entry (USD 50 on the submit page when checked) [S4]. Third-party sources
put WOTD at a judge average above 8 and Special Kudos at 6 to 7.99; CSSDA's own pages did not
confirm those cut-offs, so do not quote them to a client [S3].

### The FWA

A jury of several hundred web professionals from about 35 countries picks FWA of the Day
[S5]. FWA publishes no rubric on its site. Third-party summaries list innovation, design,
creativity, content and user experience, and one juror's account (seen only in a search
summary, not verified) puts it as **the idea, the design and the tech, all three** [S5].
Treat FWA as the idea-first jury: a school site gets in only with a genuinely new idea
carried out well, never with polish alone.

## 2. Score yourself before a jury does

Score each line 1 to 10 with evidence (a screenshot, a measured number, a test name). Anything
under 7 is the next piece of work. Do it at 1366 x 768 and at 390 x 844.

| Area | 9-10 looks like | Under 6 looks like |
|---|---|---|
| Design | One visual system on every page; type scale holds in English and Tamil; pictures graded to one look | Hero is designed, inner pages are a template |
| Usability | Top tasks (call, WhatsApp, enquire, directions) one tap from anywhere; skip the experience; works with keyboard; works on a cheap phone | The experience blocks the task; nav hidden on mobile; scroll hijacked |
| Creativity | A visitor can finish the sentence "It's the site where ___" with something no other site does | The sentence is about an effect ("it has parallax") |
| Content | Real, dated, specific; every fact confirmed; one voice | Placeholder, stock, "state-of-the-art facilities" |
| Developer | Clean console; no 404s; semantic HTML; budgets met; reduced motion handled | Errors in the console; a 4 MB hero; div soup |

Tools for the evidence: `examples/test/run-tests.cjs` (polish checks), scroll-craft's
`shoot.mjs` (scroll states and contrast), Lighthouse in Chrome DevTools (lab numbers), and
after launch the Chrome UX Report or Search Console (field numbers from real visitors).

## 3. Usability is where scroll sites lose

Nielsen Norman Group tested scrolljacking (2023) [S6]:

- Most participants were at least mildly disoriented; long scrolljacks made it much worse,
  and some users thought the page was broken.
- **Task-oriented users (their example: prospects and prospective students) found it
  distracting and a waste of time.** Exploring users were more patient.
- Worst case: changing scroll speed or direction while also asking people to read animated text.
- Worse on mobile. Persistent navigation helped people escape.
- What helped: progressive disclosure of relevant information, normal-scroll sections in
  between, no direction change, little text inside the scrolljack.

A parent looking for the school's phone number is the task-oriented user. So:

1. The experience is **scroll-linked, not scroll-hijacked**: the page scrolls at the speed
   the hand moves; footage follows the scroll position. Never change wheel speed, never
   snap the visitor away from where they scrolled.
2. **A visible exit**: "Skip the walk" (v4 has it) and quick actions that never move.
3. **Inner pages scroll normally.** One experience per site, on the home page.
4. Calm mode and reduced motion give the same content as plain sections.

## 4. What makes a site memorable

scroll-craft already covers the craft. Read these rather than re-deriving them:

- **One signature moment, one peak, and an ending that resolves**: scroll-craft
  `references/feel.md` §1 to §3. The peak-end rule (people judge an experience mostly by its
  most intense moment and its end) is the reason [S7].
- **A distinct structure, not just a different look**: scroll-craft
  `references/uniqueness.md` §2 (grammars), §3 (signature move), §4 (fingerprint gate).
- **The taste floor and the refuse list**: scroll-craft `references/taste.md`.

What this skill adds is the client-facing version of the same idea: **the idea must be
sayable by the client's own customers**. For Rightway: "It's the school site where you
grow up from LKG to Class X as you scroll, through the school's own films." A parent can say
that to another parent. A juror can say it in one line of a vote. A prospect can repeat it to
their board. If the sentence needs the word "parallax", "3D" or "animation", the idea is
not there yet.

### Where the idea comes from

Every client has a point of view only they own. Find it with four questions:

1. What does a customer see that an outsider never does? (A child sees the school from
   90 cm up.)
2. What changes over time inside this place? (A child grows from LKG to Class X.)
3. What real material exists that nobody has used? (Ten school films on YouTube.)
4. What do customers do on the site that they cannot do anywhere else? (Ask which class
   fits their child's age; reach the office on WhatsApp.)

The answer to 1 or 2 is usually the structure. The answer to 3 is the material. The answer
to 4 is the part that must never be slowed down by 1 to 3.

## 5. Things juries notice in the first minute

They open DevTools and they try a phone. Fix these before anything else:

- Console errors, failed requests, a 404 on any asset.
- A preloader with a percentage counter in front of content. For a school on 4G there is
  no page loader at all: the first screen is a real still that paints at once.
- Custom cursors that lag the pointer (scroll-craft taste.md refuse list).
- Text over moving footage without a solid band or scrim.
- A phone layout that is the desktop layout shrunk.
- Inner pages that look like a different, cheaper site.
- Placeholder text, stock pictures, fake numbers.
- No favicon, a blank share preview, the host's raw "not found" page.
  ([polish.md](polish.md) fixes all three.)
