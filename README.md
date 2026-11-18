# Rightway Matriculation School — Website

A premium, responsive, multi-page website for **Rightway Matriculation School**, Avaniyapuram, Madurai, Tamil Nadu — managed by Alhidhaya Educational Trust.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Motion** and **Lucide** icons.

---

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm run start   # run the production build
npm run lint    # eslint
```

## Project structure

```
src/
  app/            # routes: home + about, academics, facilities, achievements,
                  #         gallery, admissions, contact, privacy, terms
                  # plus sitemap.ts, robots.ts, not-found.tsx
  components/
    layout/       # Header, MobileMenu, Footer, PageTransition
    home/         # the 12 homepage sections
    shared/       # Button, SectionHeading, Reveal, ImagePlaceholder, PageHero,
                  # Logo, CountUp, GalleryGrid (lightbox), EnquiryForm, etc.
  data/           # ALL content lives here (see below)
  lib/            # small helpers
  app/globals.css # design system: colour tokens, fluid type, shadows, motion
```

## Editing content (no code changes needed)

All text, statistics and lists are centralized in `src/data/`:

| File | What it controls |
|------|------------------|
| `school.ts` | Name, contact, timings, statistics, philosophy, principal's message, academic stages, curriculum note |
| `navigation.ts` | Header/footer menus and dropdowns |
| `facilities.ts` | Facilities & ECA cards |
| `achievements.ts` | Achievements (student name / competition / year / award are blank until verified) |
| `gallery.ts` | Gallery images and categories |
| `admissions.ts` | Admission steps and FAQ |

## Replacing image placeholders

The site ships with **labelled placeholders** (no stock photos) via
`src/components/shared/ImagePlaceholder.tsx`. To use real photos:

1. Add images to `public/images/...`.
2. Swap the relevant `<ImagePlaceholder label="…" />` for a `next/image` `<Image>`,
   or extend `ImagePlaceholder` to render a real `src` when provided.
3. Each data file references images by a descriptive `image` label — replace those
   with real file paths as part of the same change.

## Replacing the logo

`src/components/shared/Logo.tsx` renders a brand-coloured **placeholder wordmark**
(retaining the logo red `#E50914` and blue `#1515D9`). Drop the official logo into
`public/images/logo/` and swap the inline SVG for it, preserving proportions.

## Content & accuracy notes (important)

- **Phone number** (`+91 77080 50500`) must be **verified before publishing**.
- **Principal's message** is temporary and marked configurable until approved.
- **Achievements** show "To be confirmed" chips — do not publish student names,
  competitions, years or awards until the school verifies them.
- **Admissions / fees / eligibility / curriculum** are placeholders to be updated
  by the school. No deadlines, fees or results are fabricated.
- **Social links** are intentionally omitted until official URLs are supplied.

## Contact form

The enquiry form uses a **mock submission** (client-side only). Wire it to a backend
(API route + email/DB + spam protection) before real message delivery.

## Connected UI/UX design systems

The project is wired to five best-in-class design sources (compatible with
Next 16 / React 19 / Tailwind v4 via the shadcn CLI registry mechanism):

| Repo | How it's connected | Use |
|------|--------------------|-----|
| **shadcn/ui** | `components.json` + `npx shadcn@latest add <name>` | Base components → `src/components/ui/` (e.g. `button`, `sonner`) |
| **Radix UI** | `radix-ui` package (installed) | Accessible primitives behind shadcn components |
| **Motion** (Framer Motion) | `motion` package (installed) | All animations/reveals/transitions |
| **Magic UI** | `@magicui` registry in `components.json` | `npx shadcn@latest add @magicui/<name>` — e.g. `shimmer-button` |
| **Aceternity UI** | `@aceternity` registry in `components.json` | `npx shadcn@latest add @aceternity/<name>` |

**Already pulled in as a demo of the connection:**
- `sonner` (shadcn base) → toast feedback on the enquiry form, mounted in `layout.tsx`.
- `@magicui/shimmer-button` → the homepage Admissions CTA (`components/home/ShimmerCta.tsx`).

**Adding more components:**
```bash
npx shadcn@latest add @magicui/marquee        # from Magic UI
npx shadcn@latest add @aceternity/spotlight-new # from Aceternity
npx shadcn@latest add dialog                    # from shadcn base
```

> Note: the shadcn CLI owns `src/app/globals.css` only for appending CSS vars/keyframes.
> The Rightway design tokens (colours, fluid type, `--radius-*`, fonts) are kept
> authoritative — the CLI's radius/font remaps were intentionally removed so new
> components inherit the school's look. shadcn writes to `src/components/ui/`, which
> is kept separate from the hand-built `src/components/shared|home|layout`.

## Accessibility & SEO

Semantic landmarks, skip link, keyboard-navigable menus and gallery lightbox,
visible focus states, `prefers-reduced-motion` support, per-page metadata,
Open Graph, sitemap, robots and `EducationalOrganization` structured data.
