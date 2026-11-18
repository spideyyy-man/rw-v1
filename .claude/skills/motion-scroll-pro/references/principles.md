# Motion principles, timing, easing, choreography

Read this before you decide what moves. Motion is a cost the visitor pays with
attention, battery and, for some people, nausea. It has to buy something.

## Contents
1. The three jobs motion may do
2. The motion inventory (write it before code)
3. Durations
4. Easing and springs
5. Choreography and stagger
6. Micro-interactions and state transitions
7. What reads as professional (and what reads as a template)

---

## 1. The three jobs motion may do

Every animation on the page must do at least one of these. If it does none,
delete it.

| Job | What it means | Examples |
|---|---|---|
| **Continuity** | Shows that this thing became that thing, so the eye does not have to search again | A thumbnail grows into the page hero (View Transition); a menu opens out of its button; a sticky stage stays while its content changes |
| **Feedback** | Confirms the hand was heard, within one frame | Button press scale; a switch thumb travels; a field shakes once on an error (plus a text message) |
| **Hierarchy** | Directs the eye to what matters now, in order | The headline lands before the sub-line; the one call to action arrives last and stays still |

Storytelling scroll (a walk, a scrubbed film) is continuity at page scale: the
hand drives time. That is the one place motion may be the content itself, and
it is the place `scroll-craft` covers in depth (devices, pacing, peak).

Things motion must never be used for: decoration that repeats on every
section, hiding content until an animation finishes, delaying the user's
next action, or carrying meaning that has no non-motion equivalent (state must
also be shown by colour, text or shape).

## 2. The motion inventory

Before writing CSS, list every moving thing in a table. It takes ten minutes
and stops "a little fade on everything" from happening.

| Element | Trigger | Job | Property | Duration / range | Easing | Calm version |
|---|---|---|---|---|---|---|
| Site header | page navigation | continuity | none (persists) | – | – | same |
| Event card → event page | click | continuity | VT morph | 340ms | ease-out | 160ms crossfade |
| Walk film | scroll | content | frame index | sticky travel 0..1 | none (exact) | still poster |
| Enquire button | press | feedback | scale .97 | 120ms | ease-out | colour only |
| Section headings | scroll entry | hierarchy | opacity + 24px rise | entry 10%..90% | linear (scroll) | none, visible |

Rules the inventory enforces:

- **One signature move per page.** The rest is quiet. The signature gets the
  budget (bytes, scroll room, attention). See scroll-craft `references/uniqueness.md` §3.
- **Scroll-linked or time-based, decided per row.** Scrubbed (tied to scroll
  position, reversible, no duration) suits things the hand should control: a
  film, a progress line, layers. Triggered (plays on a clock once a threshold is
  crossed) suits UI: a badge popping, a counter landing. Mixing them up is the
  most common amateur tell: a reveal that half-fades when you stop scrolling
  mid-way looks broken.
- **Every row has a Calm column.** If you cannot write the calm version, you do
  not understand the job the motion does. See `reduced-motion.md`.

## 3. Durations

From Nielsen Norman Group (see `sources.md`): most UI animation sits between
100 and 500ms; around 100ms for small feedback, 200 to 300ms for larger
changes such as a dialog, and 400ms+ only for large movement across a big
screen. "It is far more common for animations to be too long than too short."
Frequent animations should be shorter and subtler. Entrances run a little
longer than exits.

Working tokens (in `examples/motion-base.css`):

| Token | Value | Use |
|---|---|---|
| `--dur-press` | 120ms | press feedback, checkbox ticks |
| `--dur-small` | 180ms | toggles, chips, hover, colour changes |
| `--dur-medium` | 260ms | menus, panels, dialogs entering |
| `--dur-exit` | 180ms | anything leaving (exits are shorter) |
| `--dur-spring` | 613ms | the no-overshoot spring (perceived done by ~45%) |
| VT groups | 300 to 400ms | page-to-page morphs; root crossfade 200ms |

Scroll-linked motion has no duration: its pace is scroll distance. Budget it in
viewport heights instead (a scrubbed hero 2.2 to 3.0 screens is scroll-craft's
measured range; a client brief may set it, as Rightway's does at 0.3 to 0.35
screen per walk).

Hover motion must not run on touch: gate it with
`@media (hover: hover) and (pointer: fine)`.

## 4. Easing and springs

- **ease-out for entrances and feedback.** It moves at once and settles, so the
  eye lands with it. `cubic-bezier(0.23, 1, 0.32, 1)` is a strong default; the
  built-in `ease` is too weak to read as intentional.
- **ease-in only for exits**, and short: things accelerate away.
- **ease-in-out** for something travelling between two resting places (a
  carousel slide, a tab indicator).
- **linear** only for scroll-linked animation (scroll is already the easing)
  and for opacity crossfades in Calm.
- **Never ease-in on an entrance.** It delays the moment the eye is waiting for.

### Springs with `linear()`

CSS `linear()` (Chrome 113, Firefox 112, Safari 17.2) draws any curve as
straight segments, so it can express a spring or bounce. A spring is
physics, so it also implies a duration: the same `linear()` on a different
duration is a different spring.

```bash
node scripts/spring.mjs 300 35      # stiffness damping [mass] -> no overshoot, 613ms
node scripts/spring.mjs 170 18      # 4.9% overshoot, 856ms
```

The script simulates the spring, simplifies the curve to the fewest points
within 0.002 of the true curve (about 20 stops), and prints a matched pair
`--dur` + `--ease`. Damping ratio `c / (2 * sqrt(k * m))`: 1.0 settles with no
overshoot (default for professional, calm UI); about 0.7 gives a small
overshoot (switches, things the hand threw); under 0.5 bounces visibly
(playful brands only). Overshoot moves an element past where it belongs, so
Calm uses `--ease-out` instead.

## 5. Choreography and stagger

- **Order follows reading order and importance.** Headline, then supporting
  line, then the action. Never animate the action first.
- **Stagger 30 to 80ms per item, total capped near 300ms.** The example caps
  at 6 steps of 45ms (`min(sibling-index() - 1, 6) * var(--stagger)`). An
  uncapped stagger on a 20-item grid makes the last card wait a second.
- **One thing moves at a time where the eye is.** Two simultaneous movements in
  the same area compete. Overlap a little (start the next at 60 to 70% of the
  previous) so it feels like one gesture.
- **Things that leave go first and go faster** than things that arrive.
- **Shared direction.** If the page slides left on forward navigation, it
  slides right on back (View Transition `types`, see `view-transitions.md`).
- **Distance stays small.** 8 to 24px of travel for entering content; 4 to 8%
  scale. Large travel reads as theatrical and is a vestibular trigger.
- **Nothing appears from nothing.** Enter from `scale(.95)` or 12 to 24px offset
  plus `opacity: 0`, never `scale(0)`.

## 6. Micro-interactions and state transitions

Patterns in `examples/micro.html`, all tested (see `examples/README.md`):

| Pattern | Technique | Calm |
|---|---|---|
| Press | `:active { scale: .97 }`, 120ms ease-out | colour change only |
| Switch | thumb `translate` with `--spring-bounce`; colour also changes, so state never depends on motion | colour fade, thumb jumps |
| Disclosure | `<details>` + `::details-content` + `interpolate-size: allow-keywords` animating `block-size` to `auto` (Chromium; elsewhere it opens instantly, which is fine) | opacity only |
| Dialog | `@starting-style` for the entry state; `transition-behavior: allow-discrete` on `display` and `overlay` so it stays visible while it fades out | no scale |
| List entrance | `animation-delay` from `sibling-index()` with an `nth-child` fallback | fade, no stagger |
| Status | text in a `role="status"` region, so the change is announced | same |

Rules:

- Feedback starts within one frame of the input. Never wait on a network
  response to show the press; show the press, then the result.
- Animating `height` is layout work. Fine for one small panel on a click; never
  for something tied to scroll or for many elements.
- A state change that a screen-reader user needs must also be in text
  (`aria-checked`, `aria-expanded`, a status message). Motion is extra.
- Focus is never moved or hidden by an animation. `examples/motion-base.css`
  forces any reveal containing focus to be visible.

## 7. What reads as professional

Awwwards scores Site of the Day on design 40%, usability 30%, creativity 20%,
content 10% (see `sources.md`). Motion helps all four only when it is
restrained. The tells of a template site, in order of how often they appear:

1. The same fade-up on every section. (Use one reveal style, on headings only,
   or none.)
2. Reveals that leave content half-transparent when the visitor stops
   scrolling. Measured: a `view()` reveal on a card already in the first
   viewport sat at opacity 0.40 at page load. Never put a scroll reveal on
   anything visible at load.
3. Easing that is linear or the default `ease` on UI.
4. Long durations (600ms+ on UI).
5. Smooth-scroll hijacking (wheel inertia libraries). Native scrolling is a
   feature; the visitor's hand and their assistive tech both depend on it.
6. A "scroll down" arrow, section counters, cursor followers with no job.
7. Motion that does not exist on phones because it was only designed for a
   1440px screen.

What reads as expensive: one signature scene that only this client could have
(made from their own material), page-to-page continuity (a View Transition
that carries the picture you tapped into the next page), instant and precise
feedback on every control, and a Calm version that is clearly designed rather
than switched off.
