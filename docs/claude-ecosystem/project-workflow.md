# Workflow for the Rightway website

The step-by-step order for building or refactoring any version, with the skill to use at each step.
Each step ends on something you can check.

## 0. Before starting
- Read `CLAUDE.md` (the rules) and the version's own CONTRACT.md / README.md / REQUESTS.md.
- **Never edit a site the user may have open.** Copy it to a staging folder on another port, build and check there, then promote with a backup.
- Large or multi-step work: enter plan mode and test the plan with `grilling`. Use the Agent or Workflow tool to fan out across pages or versions.

## 1. Brief and journey (scroll-craft, ui-ux-pro §1–2)
- Audiences and top tasks (parents first), tap counts from the home page, the scroll journey, the feeling curve and the peak moment.
- Done when: BRIEF.md and a top-task table exist.

## 2. Design system (ui-ux-pro §5, frontend-design, ui-ux-pro-max lookups)
- Tokens: colour roles with measured contrast pairs, a 4 px spacing scale, fluid type steps with a Tamil partner font.
- Use `ui-ux-pro-max` only to look up palettes, font pairings or Next.js/Tailwind rules. ui-ux-pro decides.
- Done when: `node .claude/skills/ui-ux-pro/scripts/contrast.cjs --css <tokens.css> --pair …` passes for every pair.

## 3. Scroll story and motion
- Plan the acts with scroll-craft: at least 4 device families, no repeats in a row, one signature move.
- **Next.js build:** use GSAP through `@gsap/react` (`useGSAP`, scoped cleanup) and ScrollTrigger (skills gsap-react, gsap-scrolltrigger, gsap-performance).
- Reduced motion goes through `gsap.matchMedia()` and gets a designed calm version (motion-scroll-pro).
- **Static versions (v2–v4):** follow motion-scroll-pro patterns.
- Everything is a function of scroll position. No autoplay. Transforms and opacity only. At most one clip-path animating at a time.
- Done when: wheel-scroll captures at 1366×625 and 360×740 show the motion a person would notice, and the reduced-motion pass is clean.

## 4. App build (Next.js / React / TypeScript)
- Read `node_modules/next/dist/docs/` before using a Next.js API (AGENTS.md: this version has breaking changes).
- Method: mattpocock `codebase-design` for module boundaries, `domain-modeling` for enquiries, users and content, `tdd` for logic.
- **Enquiry form:** follow ui-ux-pro forms.md:
  - labels above fields, errors before the input, an error summary;
  - three boxes for date of birth;
  - WhatsApp handoff plus a server route;
  - don't ask for the child's name in a first enquiry.
- **Backend, database and admin dashboard.** No Claude tool is needed for these; they're decisions:
  - **Storage:** Postgres (already installed locally, version 17) or a hosted Postgres.
  - **Data access:** Next.js route handlers or server actions.
  - **Validation:** a schema validator.
  - **Admin:** an authenticated area for enquiries and content.
  - Use `/security-review` before any admin or data route ships.
- Done when: `npx tsc --noEmit` and `npx eslint` pass, and `/code-review` has no open findings.

## 5. SEO (seo-audit, schema, showcase-site)
- One `<title>` and meta description per page, canonical URLs, `sitemap.xml` and `robots.txt`, `lang` attributes, Open Graph cards with no children's faces.
- JSON-LD: `School` / `EducationalOrganization` with only confirmed facts (name, address, phone, founding year), plus `BreadcrumbList` on inner pages. No invented ratings or reviews.
- Done when: the rendered page contains the JSON-LD (checked in a browser, not curl) and the Rich Results Test passes.

## 6. Accessibility and performance (ui-ux-pro §11–12, accessibility-audit)
- `node .claude/skills/ui-ux-pro/scripts/ux-audit.cjs <urls> --out <dir>` on every page at phone and laptop sizes. Target: zero FAIL.
- Throttled phone: LCP ≤ 2.5 s and CLS ≤ 0.1. Hero in the HTML with `fetchpriority="high"`, self-hosted fonts with matched fallbacks.
- Manual pass: tab order, focus never hidden under sticky bars, 200% zoom, Tamil at 320 px.

## 7. Automated browser tests
- Now: playwright-core scripts (`ux-audit.cjs`, each version's `lab/qa.cjs`) and the Playwright MCP for checks by hand.
- When the Next.js site has real routes: `npm i -D @playwright/test`, with tests for nav, enquiry submit (WhatsApp URL and server route), reduced motion, and no console errors. Use the installed Chrome channel.

## 8. Release
- Critique (ui-ux-pro critique.md + design-critique), then work through ui-ux-pro qa-checklist.md.
- Facts register checked against the school's confirmations. Unconfirmed items stay `hidden`.

## Decided by the owner (8 Nov 2026)
- **v1 moves from Motion to GSAP.** GSAP is the only animation library for the React/Next.js work.
- **Founding year: 2011.**
- **SEO is on hold.** Step 5 is skipped until the owner restarts it. The seo-audit and schema skills stay installed for later.

## Decisions waiting on the owner
1. **WhatsApp number.** Is it the office number +91 77080 50500?
2. **Backend and hosting.** Database location, admin users and where the site is hosted.
3. **Photos for v2.** Replace the stock photos with v4's real stills.
4. **The school's web address.** rightwayislamicschool.com is assumed, not confirmed.
