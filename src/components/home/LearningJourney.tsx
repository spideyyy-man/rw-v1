"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  GraduationCap,
  Dumbbell,
  Palette,
  HeartHandshake,
  ArrowDown,
} from "lucide-react";
import { academicStages, school } from "@/data/school";
import { LinkButton } from "@/components/shared/Button";
import { ENQUIRY_HREF } from "@/lib/contact";
import { AFTER_JOURNEY_ID } from "@/lib/anchors";
import { EASE_OUT, gsap, useGSAP, withMotionPreference } from "@/lib/gsap";
import { useMediaQuery } from "@/lib/useMediaQuery";

/**
 * While it is enabled, ScrollTrigger keeps an empty animation-frame loop
 * running (a browser-bug workaround), on every page. Only the journey needs
 * it, so it is switched on while the animated journey is on the page and
 * off when it leaves (reduced-motion visitors never start it).
 */
const scrollTriggerState = { registered: false, enabled: false, users: 0, stopFrame: 0 };
function startScrollTrigger() {
  const s = scrollTriggerState;
  s.users++;
  cancelAnimationFrame(s.stopFrame);
  if (s.enabled) return;
  if (s.registered) ScrollTrigger.enable();
  else gsap.registerPlugin(ScrollTrigger);
  s.registered = s.enabled = true;
}
function stopScrollTrigger() {
  const s = scrollTriggerState;
  if (--s.users > 0) return;
  // A frame later, so a remount in the same tick (React StrictMode, Fast
  // Refresh) keeps the one loop instead of starting a second.
  s.stopFrame = requestAnimationFrame(() => {
    if (s.users > 0 || !s.enabled) return;
    ScrollTrigger.disable();
    s.enabled = false;
  });
}

/* ------------------------------------------------------------------ */
/* Journey content — 6 phases: intro, 4 academic stations, branch      */
/* ------------------------------------------------------------------ */

type Phase = {
  kind: "intro" | "station" | "branch";
  eyebrow: string;
  title: string;
  classes?: string;
  body: string;
};

const WELCOME = `Welcome to ${school.name}`;

const PHASES: Phase[] = [
  {
    kind: "intro",
    eyebrow: WELCOME,
    title: "Every Child Begins a Journey.",
    body: "Scroll to follow a student's path from their very first day — through knowledge, values and the moments that shape a lifetime.",
  },
  ...academicStages.map<Phase>((s) => ({
    kind: "station",
    eyebrow: `${s.level} · ${s.classes}`,
    title: s.title,
    classes: s.classes,
    body: s.body,
  })),
  {
    kind: "branch",
    eyebrow: "Beyond the classroom",
    title: "Where Talents Take Flight.",
    body: "The road opens out — into sport, creativity and the values that stay for life. This is where well-rounded individuals are made.",
  },
];

const STATIONS = PHASES.filter((p) => p.kind === "station");

/** Which phase a point of the journey (0–1) belongs to. */
function phaseAt(progress: number) {
  return progress < 0.12 ? 0 : progress < 0.3 ? 1 : progress < 0.5 ? 2 : progress < 0.7 ? 3 : progress < 0.88 ? 4 : 5;
}

// Path fractions where the 4 academic station markers sit.
const MARKER_FRACS = [0.2, 0.4, 0.6, 0.8];

// The winding road, drawn in a 1000×640 viewBox.
const ROAD_D =
  "M 110 70 C 360 60 380 210 540 220 C 720 232 760 70 900 150 C 1010 215 840 340 650 360 C 430 383 360 470 470 540 C 560 598 760 560 900 590";

// The words leave, then the next phase arrives (0.3 s each).
const WORDS_OUT = { opacity: 0, y: -10, duration: 0.3, ease: EASE_OUT, overwrite: true } as const;
const WORDS_IN_FROM = { opacity: 0, y: 14 } as const;
const WORDS_IN = { opacity: 1, y: 0, duration: 0.3, ease: EASE_OUT, overwrite: true } as const;

/* ------------------------------------------------------------------ */

/**
 * The still version is used for reduced motion, and for very short
 * viewports (a landscape phone, or a laptop zoomed to 200%+), which cannot
 * hold the pinned stage without clipping its words. 1366x625 laptops keep
 * the journey. Both checks are hydration-safe (server snapshot: false).
 */
export function LearningJourney() {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const short = useMediaQuery("(max-height: 500px)");
  if (reduce || short) return <JourneyStatic />;
  return <JourneyAnimated />;
}

/* ---------------------------- animated ---------------------------- */

/**
 * The stage is CSS-sticky inside a tall section; one ScrollTrigger scrubs
 * a timeline across the section (progress 0 → 1 = the timeline's 1 second).
 * Everything that moves is a transform or an opacity, except the gold road,
 * which draws with stroke-dashoffset (paint only, no layout).
 * The first phase is server-rendered at full strength; the words only
 * change after the visitor scrolls.
 * The timeline exists only while the journey is on (or near) the screen,
 * so the rest of the home page runs without ScrollTrigger's frame loop;
 * coming back rebuilds it at the current scroll position.
 */
function JourneyAnimated() {
  const outerRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const wordsRef = useRef<HTMLDivElement>(null);

  const [markers, setMarkers] = useState<{ x: number; y: number }[]>([]);
  // `phase`: where the scroll is (markers, progress rail). `shown`: the
  // phase whose words are on screen, which follows once the old words left.
  const [phase, setPhase] = useState(0);
  const [shown, setShown] = useState(0);
  // The journey opens the page, so it starts on screen.
  const [nearScreen, setNearScreen] = useState(true);

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const L = p.getTotalLength();
    setMarkers(
      MARKER_FRACS.map((f) => {
        const pt = p.getPointAtLength(f * L);
        return { x: pt.x, y: pt.y };
      }),
    );
  }, []);

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    const io = new IntersectionObserver(([entry]) => setNearScreen(entry.isIntersecting), {
      rootMargin: "25% 0px",
    });
    io.observe(outer);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const path = pathRef.current;
      const words = wordsRef.current;
      if (!nearScreen || !outer || !path || !words) return;
      const q = gsap.utils.selector(outer);
      startScrollTrigger();

      // ---- The words: out, swap, in (what AnimatePresence mode="wait" did).
      // Plain tweens, killed in the cleanup below. (Not contextSafe: these run
      // from ScrollTrigger callbacks, sometimes inside the matchMedia context,
      // and a contextSafe call there nests the two contexts in each other.)
      let onScreen = shown;
      let wanted = shown;
      let leaving = false;
      let alive = true;
      let wordsTween: gsap.core.Tween | null = null;
      const enter = () => {
        wordsTween = gsap.fromTo(words, WORDS_IN_FROM, {
          ...WORDS_IN,
          onComplete: () => {
            if (alive && wanted !== onScreen) leave();
          },
        });
      };
      const leave = () => {
        leaving = true;
        wordsTween = gsap.to(words, {
          ...WORDS_OUT,
          onComplete: () => {
            if (!alive) return;
            leaving = false;
            if (wanted !== onScreen) {
              onScreen = wanted;
              flushSync(() => setShown(onScreen));
            }
            enter();
          },
        });
      };
      const goTo = (idx: number) => {
        if (idx === wanted) return;
        wanted = idx;
        setPhase(idx);
        if (!leaving && idx !== onScreen) leave();
      };

      withMotionPreference((motionOK) => {
        if (!motionOK) return;
        const L = path.getTotalLength();
        const avatar = q("[data-avatar]")[0];
        const setX = gsap.quickSetter(avatar, "x");
        const setY = gsap.quickSetter(avatar, "y");
        const along = { t: 0 };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => goTo(phaseAt(self.progress)),
          },
        });
        tl
          // The student walks the road; the gold road draws in behind.
          .to(along, {
            t: 1,
            duration: 1,
            onUpdate: () => {
              const pt = path.getPointAtLength(along.t * L);
              setX(pt.x);
              setY(pt.y);
            },
          }, 0)
          .fromTo(q("[data-road]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1 }, 0)
          // Sky: dawn → midday → dusk.
          .fromTo(q('[data-sky="dawn"]'), { opacity: 1 }, { opacity: 0, duration: 0.33 }, 0)
          .fromTo(q('[data-sky="noon"]'), { opacity: 0 }, { opacity: 1, duration: 0.32 }, 0.18)
          .to(q('[data-sky="noon"]'), { opacity: 0, duration: 0.28 }, 0.5)
          .fromTo(q('[data-sky="dusk"]'), { opacity: 0 }, { opacity: 1, duration: 0.38 }, 0.62)
          // Sun: across the sky (8% → 88%), up then down (72% → 10% → 72%).
          .fromTo(q("[data-sun-x]"), { xPercent: 0 }, { xPercent: 80, duration: 1 }, 0)
          .fromTo(q("[data-sun-y]"), { yPercent: 0 }, { yPercent: -62, duration: 0.5 }, 0)
          .to(q("[data-sun-y]"), { yPercent: 0, duration: 0.5 }, 0.5)
          .fromTo(q("[data-sun]"), { scale: 0.8 }, { scale: 1.1, duration: 0.5 }, 0)
          .to(q("[data-sun]"), { scale: 0.8, duration: 0.5 }, 0.5)
          // Clouds drift apart (parallax).
          .fromTo(q('[data-cloud="near"]'), { xPercent: 0 }, { xPercent: -55, duration: 1 }, 0)
          .fromTo(q('[data-cloud="far"]'), { xPercent: 0 }, { xPercent: 40, duration: 1 }, 0)
          // The scroll cue fades once the journey starts.
          .fromTo(q("[data-cue]"), { opacity: 1 }, { opacity: 0, duration: 0.08 }, 0);

        // Arriving mid-journey (a reload, the back button): start on the right phase.
        const st = tl.scrollTrigger;
        if (st && st.progress > 0) goTo(phaseAt(st.progress));
      });

      return () => {
        alive = false;
        wordsTween?.kill();
        // Never leave the words half-faded.
        gsap.set(words, { clearProps: "opacity,transform" });
        stopScrollTrigger();
      };
    },
    { scope: outerRef, dependencies: [nearScreen], revertOnUpdate: true },
  );

  const current = PHASES[shown];
  // One h1 for the page (the welcome); the stations are sub-headings.
  const Heading = current.kind === "intro" ? "h1" : "h2";

  return (
    <section
      ref={outerRef}
      className="relative h-[440vh] md:h-[520vh]"
      aria-label="A student's learning journey at Rightway"
    >
      {/* Every stage in plain text, for screen readers and anyone who
          does not scroll the animation (parity with the visual journey). */}
      <ol className="sr-only">
        {STATIONS.map((p) => (
          <li key={p.title}>
            {p.title}, {p.classes}: {p.body}
          </li>
        ))}
      </ol>

      {/* Pinned stage (CSS sticky). Solid navy base so the white text always
          has a ground, even before the sky layers paint. On phones the
          content is centred in the space above the quick-action bar.
          overflow-clip only trims the soft veil's blur at the edges: the
          words were measured to fit with WCAG text spacing at 360x640,
          360x740, 1366x625 and 1366x768, and shorter screens get the still
          version. */}
      <div className="sticky top-0 h-[100svh] overflow-clip bg-navy-900 pt-[var(--header-h)] pb-[calc(var(--bar-h)+env(safe-area-inset-bottom))] lg:pb-0">
        {/* Decorative layers, clipped in their own box: the drifting clouds
            and the sun never widen the stage. Inline styles are the
            journey's first frame, so the server HTML matches it. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {/* ---- Sky layers ---- */}
          <div
            data-sky="dawn"
            style={{ opacity: 1, background: "linear-gradient(180deg,#0b1424 0%,#1d2f52 45%,#c8a45d 135%)" }}
            className="absolute inset-0 -z-30"
          />
          <div
            data-sky="noon"
            style={{ opacity: 0, background: "linear-gradient(180deg,#12563f 0%,#176b50 48%,#faf9f5 125%)" }}
            className="absolute inset-0 -z-30"
          />
          <div
            data-sky="dusk"
            style={{ opacity: 0, background: "linear-gradient(180deg,#101d35 0%,#7a4a24 68%,#c8a45d 115%)" }}
            className="absolute inset-0 -z-30"
          />

          {/* ---- Sun: two stage-sized carriers move it (transforms only) ---- */}
          <div data-sun-x="" className="absolute inset-0 -z-20">
            <div data-sun-y="" className="absolute inset-0">
              <div
                data-sun=""
                style={{ transform: "scale(0.8)" }}
                className="absolute left-[8%] top-[72%] -ml-12 -mt-12 h-24 w-24 rounded-full bg-gold-300 blur-[2px]"
              >
                <div className="absolute inset-0 rounded-full bg-gold-300 shadow-[0_0_80px_30px_rgba(220,195,141,0.55)]" />
              </div>
            </div>
          </div>

          {/* ---- Clouds (parallax). Smaller and fainter on phones, where
              the text spans the whole width. ---- */}
          <div data-cloud="near" className="absolute left-[12%] top-[22%] -z-20 opacity-40 md:opacity-70">
            <Cloud className="h-10 w-24 md:h-16 md:w-40" />
          </div>
          <div data-cloud="far" className="absolute right-[10%] top-[34%] -z-20 opacity-30 md:opacity-50">
            <Cloud className="h-8 w-20 md:h-12 md:w-28" />
          </div>

          {/* ---- Rolling hills ---- */}
          <svg
            className="absolute bottom-0 left-0 -z-10 w-full"
            viewBox="0 0 1000 220"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path d="M0 140 C 200 90 320 170 520 140 C 720 110 820 180 1000 130 L1000 220 L0 220 Z" fill="rgba(16,29,53,0.35)" />
            <path d="M0 180 C 240 140 360 200 560 175 C 760 150 860 205 1000 170 L1000 220 L0 220 Z" fill="rgba(16,29,53,0.6)" />
          </svg>

          {/* ---- The road + avatar ---- */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 1000 640"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden
          >
            {/* faint full road */}
            <path
              ref={pathRef}
              d={ROAD_D}
              fill="none"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray="2 14"
            />
            {/* travelled road draws in (path length normalised to 1) */}
            <path
              data-road=""
              d={ROAD_D}
              pathLength={1}
              fill="none"
              stroke="#c8a45d"
              strokeWidth={5}
              strokeLinecap="round"
              style={{ strokeDasharray: "1 2", strokeDashoffset: 1 }}
            />

            {/* station markers */}
            {markers.map((m, i) => {
              const on = phase === i + 1;
              return (
                <g key={i}>
                  <circle cx={m.x} cy={m.y} r={on ? 16 : 11} fill={on ? "#176b50" : "rgba(255,255,255,0.85)"} />
                  <circle cx={m.x} cy={m.y} r={on ? 7 : 5} fill={on ? "#dcc38d" : "#101d35"} />
                </g>
              );
            })}

            {/* avatar — a student with a mortarboard, at the road's start */}
            <g data-avatar="" transform="translate(110 70)">
              <circle r={22} fill="#ffffff" />
              <circle r={22} fill="none" stroke="#c8a45d" strokeWidth={3} />
              <circle cx={0} cy={2} r={9} fill="#176b50" />
              <rect x={-12} y={-13} width={24} height={5} rx={2} fill="#101d35" />
              <rect x={-2.2} y={-11} width={4.4} height={9} fill="#101d35" />
            </g>
          </svg>
        </div>

        {/* ---- Content panel ---- */}
        <div className="container-rw relative z-10 flex h-full items-center">
          <div className="relative max-w-xl lg:max-w-3xl">
            {/* Legibility veil: a soft navy pool behind the words, so the sun,
                clouds and the bright midday sky never pass behind bare text. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10 rounded-[3rem] bg-navy-900/60 blur-2xl md:-inset-x-12"
            />
            <div ref={wordsRef}>
              <p className="eyebrow rule-gold text-gold-300">{current.eyebrow}</p>
              <Heading className="mt-4 font-display type-journey text-balance text-white drop-shadow">
                {current.title}
              </Heading>
              <p className="mt-5 max-w-lg type-lead text-pretty text-white">
                {current.body}
              </p>

              {current.kind === "branch" && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {[
                    { icon: Dumbbell, label: "Sports & Martial Arts" },
                    { icon: Palette, label: "Arts & Creativity" },
                    { icon: HeartHandshake, label: "Values & Character" },
                  ].map(({ icon: Icon, label }) => (
                    <span
                      key={label}
                      className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-inset ring-white/20 backdrop-blur-sm"
                    >
                      <Icon className="h-4 w-4 text-gold-300" />
                      {label}
                    </span>
                  ))}
                </div>
              )}

              {(current.kind === "intro" || current.kind === "branch") && (
                <div className="mt-7 flex flex-wrap gap-3 sm:gap-4">
                  <LinkButton href={ENQUIRY_HREF} size="lg" variant="gold" withArrow>
                    Admission Enquiry
                  </LinkButton>
                  {/* Phones: one action here (the bar below carries the rest),
                      so the words fit above the quick-action bar. */}
                  <LinkButton href="/about" size="lg" variant="secondary" className="hidden sm:inline-flex">
                    Explore Our School
                  </LinkButton>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ---- Progress rail (visual only; the stages are listed above for
            screen readers) ---- */}
        <div
          aria-hidden="true"
          className="absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-3 md:flex"
        >
          {PHASES.map((p, i) => (
            <div key={i} className="flex items-center justify-end gap-2">
              <span
                className={`text-sm font-semibold transition-opacity ${
                  phase === i ? "visible text-gold-300 opacity-100" : "invisible opacity-0"
                }`}
              >
                {p.kind === "station" ? p.classes : p.kind === "intro" ? "Start" : "Beyond"}
              </span>
              <span
                className={`h-2.5 w-2.5 rounded-full transition-[scale,background-color] ${
                  phase === i ? "scale-125 bg-gold-300" : "bg-white/35"
                }`}
              />
            </div>
          ))}
        </div>

        {/* ---- Scroll cue (fades after start) + a skip that stays ---- */}
        <div className="absolute inset-x-0 bottom-[calc(var(--bar-h)+env(safe-area-inset-bottom)+0.5rem)] z-10 flex flex-col items-center gap-1.5 lg:bottom-6">
          <div
            data-cue=""
            className="flex items-center gap-2 text-sm text-on-dark-soft [@media(max-height:720px)]:hidden"
            aria-hidden="true"
          >
            <GraduationCap className="h-5 w-5 text-gold-300" />
            <span>Scroll to begin the journey</span>
          </div>
          <a
            href={`#${AFTER_JOURNEY_ID}`}
            className="tone-dark inline-flex min-h-11 items-center gap-2 rounded-full bg-navy-900/70 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/40 backdrop-blur-sm transition-colors hover:bg-navy-900"
          >
            Skip the journey
            <ArrowDown className="cue-nudge h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function Cloud({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden>
      <g fill="rgba(255,255,255,0.75)">
        <circle cx={45} cy={40} r={26} />
        <circle cx={80} cy={32} r={32} />
        <circle cx={118} cy={42} r={24} />
        <rect x={40} y={46} width={85} height={22} rx={11} />
      </g>
    </svg>
  );
}

/* --------------------- reduced-motion fallback -------------------- */

function JourneyStatic() {
  return (
    <section className="relative overflow-hidden bg-navy-900 pt-[calc(var(--header-h)+3rem)] pb-16 text-white">
      <div className="container-rw">
        <p className="eyebrow rule-gold text-gold-300">{WELCOME}</p>
        <h1 className="mt-4 max-w-3xl font-display type-hero text-balance">
          Every Child Begins a Journey.
        </h1>
        <p className="mt-5 max-w-xl type-lead text-on-dark-soft">
          From their first day in kindergarten to Class X, every student travels a
          path of knowledge, values and growth.
        </p>

        <ol className="mt-12 flex flex-col gap-6 border-l border-white/15 pl-6">
          {STATIONS.map((p) => (
            <li key={p.title} className="relative">
              <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-gold ring-4 ring-navy-900" />
              <p className="text-sm font-semibold text-gold-300">{p.eyebrow}</p>
              <h2 className="mt-1 font-display type-h3">{p.title}</h2>
              <p className="mt-1 text-[0.9375rem] leading-relaxed text-on-dark-soft">{p.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap gap-4">
          <LinkButton href={ENQUIRY_HREF} size="lg" variant="gold" withArrow>
            Admission Enquiry
          </LinkButton>
          <LinkButton href="/about" size="lg" variant="secondary">
            Explore Our School
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
