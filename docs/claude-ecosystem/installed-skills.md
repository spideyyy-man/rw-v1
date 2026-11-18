# Installed skills and what they do

Status on 8 Nov 2026, Claude Code 2.1.319 on Windows 11, used through the VS Code extension.
"Primary" marks the one tool for that job (see conflict-analysis.md). Everything else is a helper, or isn't used for this project.

## Project scope: `D:\RW\.claude\skills` (only this project sees them)

| Skill | Role | What it gives |
|---|---|---|
| ui-ux-pro | **Primary design workflow** | School-site UX: IA, conversion paths (WhatsApp, call, visit), forms, Tamil type, WCAG 2.2 AA, Core Web Vitals, critique and QA. Tools: `scripts/ux-audit.cjs` (phone + laptop audit), `scripts/contrast.cjs` |
| scroll-craft | **Primary scroll-story planner** | Page grammar, feeling curve, signature move, layered hero, taste floor (`references/taste.md`), static server `scripts/serve.mjs`, `shoot.mjs` contact sheets |
| motion-scroll-pro | Primary motion build (static sites) | Scroll timelines, sticky scenes, image-sequence scrubbing, View Transitions, reduced-motion "Calm" version, motion performance |
| showcase-site | Polish and presentation | Award criteria, share cards, 404, favicons, case-study layer, pitch, children's-privacy checks |
| ui-ux-pro-max | Data lookup (new) | Offline search of 192 palettes, 74 font pairings, 80 styles, 120 UX rules, GSAP presets, and Next.js/React/shadcn/Tailwind stack rules. `python D:/RW/.claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack nextjs` |
| seo-audit | **Primary SEO** (new) | Technical and on-page SEO audit, local SEO (Google Business Profile, map pack), international/hreflang, Core Web Vitals |
| schema | Structured data (new) | schema.org JSON-LD that matches the page (EducationalOrganization/School, BreadcrumbList, Event), with current Google rich-result rules |

The first four were written for static HTML/CSS/JS. When building in Next.js, use them for the design decisions and the official GSAP React skills for the code.

## User scope: `C:\Users\GOD\.claude\skills` (every project)

| Skill(s) | Role for this project |
|---|---|
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react, gsap-plugins, gsap-performance, gsap-utils, gsap-frameworks | **Primary animation knowledge.** Official GreenSock skills, byte-identical to greensock/gsap-skills. Use gsap-react (useGSAP, cleanup) and gsap-scrolltrigger for the Next.js build |
| hyperframes suite (hyperframes, -core, -animation, -cli, -creative, -keyframes, -registry, -studio, -audio), media-use, motion-graphics, general-video, product-launch-video, faceless-explainer, slideshow, music-to-video, pr-to-video, talking-head-recut, embedded-captions, remotion-to-hyperframes, figma (HyperFrames) | Video production. Use only for a school promo video or a site demo reel |
| module-audit, scope | Hyatt ERP. Not used here |
| synced built-ins (docx, pdf, pptx, xlsx, skill-creator, deep-research, docs, built-in-browser, chrome-browser, computer-use and others) | Documents and research, e.g. a PDF prospectus |

## Plugins

| Plugin | Source | Role |
|---|---|---|
| frontend-design 1.1.1 | claude-plugins-official (user scope) | **Taste and art direction** for new UI |
| design-skills | synced from claude.ai | design-critique and accessibility-audit for critiques; design-systems, interaction-design, ux-writing as reference |
| mattpocock-skills 1.2.3 | synced from claude.ai | **Primary engineering method**: tdd, diagnosing-bugs, codebase-design, domain-modeling, grilling, prototype, code-review, research |
| lean-pm-skills, product-management | synced from claude.ai | Product planning (PRD, roadmap, stakeholder update). Its MCP connectors need sign-in and aren't needed here |

## Built into Claude Code (no install)
- Skills: /code-review, /simplify, /security-review, /init, /loop, /schedule, workflow-authoring.
- Tools: plan mode (**primary planning**), the Agent tool and Workflow tool (**primary orchestration**), git worktree isolation, auto-memory (**primary memory**, with CLAUDE.md).
- VS Code integration: TypeScript and ESLint diagnostics through the IDE.

## MCP servers relevant to this project
| Server | Scope | Status |
|---|---|---|
| playwright (`npx -y @playwright/mcp@0.0.84`, Microsoft) | project, `D:\RW\.mcp.json` (new) | Added; **needs your one-time approval** (see installation-report.md) |
| Claude Docs, Google Docs, Google Sheets, ClickUp | claude.ai connectors | Connected; not needed for the site |
