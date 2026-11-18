# Installation report: 8 Nov 2026

**Method**
- Each candidate was looked up at its official source and checked with `gh api` (owner, stars, last push, licence, archived).
- It was then shallow-cloned into a quarantine folder and read: manifests, hooks, scripts, SKILL.md.
- Nothing from a clone was run before review.
- Anything that adds hooks, status lines, proxies, background workers, telemetry or a second memory/planning/orchestration system was rejected or skipped. See conflict-analysis.md.

**Backup before changes:** `C:\Users\GOD\.claude\backups\20261108-pre-ecosystem\` holds:
- global settings.json, installed_plugins.json and known_marketplaces.json;
- both copies of .claude.json;
- the project `.claude\` folder.

**Global configuration was not changed.** settings.json, plugins and marketplaces are byte-identical to the backup.

## Installed (all project scope, `D:\RW`)
| Component | Kind | Source (verified) | Location | Notes |
|---|---|---|---|---|
| schema | skill | coreyhaines31/marketingskills @ 96798cf, MIT | `.claude/skills/schema` | Markdown only. Copied unchanged + LICENSE + SOURCE.md |
| seo-audit | skill | same repo @ 96798cf, MIT | `.claude/skills/seo-audit` | Markdown only. Copied unchanged. Treats fetched pages as untrusted |
| ui-ux-pro-max | skill | nextlevelbuilder/ui-ux-pro-max-skill @ 4f2dbb6, MIT | `.claude/skills/ui-ux-pro-max` | Core skill only. Python standard library, no network. Changes: script path made absolute; description set so ui-ux-pro stays primary |
| playwright | MCP server | `@playwright/mcp@0.0.84` (npm, Microsoft maintainers; repo microsoft/playwright-mcp) | `.mcp.json` | Pinned version. The Playwright MCP you had came from the *other* claude.ai account's sync and isn't active under the current login |
| CLAUDE.md | project instructions | written here | `D:\RW\CLAUDE.md` | Imports AGENTS.md; sets one main tool per job and the standing site rules |

## Already installed (kept, nothing reinstalled)
| Component | Location | Verified |
|---|---|---|
| Matt Pocock skills (v1.2.3) | synced plugin | Upstream mattpocock/skills is v1.3.2; the claude.ai sync updates it. A second copy would duplicate it |
| GSAP skills (8) | `~/.claude/skills/gsap-*` | Byte-identical to greensock/gsap-skills (official, MIT) |
| Skills by Anthropic | frontend-design plugin + synced built-ins | frontend-design is identical to anthropics/skills; docx/pdf/pptx/xlsx/skill-creator are synced |
| design-skills, lean-pm-skills, product-management | synced plugins | Loaded |
| Figma MCP | inside product-management | Present; needs sign-in through `/mcp` if ever used |
| ui-ux-pro, scroll-craft, motion-scroll-pro, showcase-site | `.claude/skills` | Unchanged |

## Skipped (useful elsewhere, redundant or premature here)
| Candidate | Reason |
|---|---|
| UI UX Pro Max (full plugin: 7 skills, CLI) | Only the core search skill was needed. The others overlap ui-ux-pro and frontend-design and trigger broadly; the `design` skill calls paid image APIs |
| Figma plugin (figma/mcp-server-guide) | Rightway's designs aren't in Figma. The MCP is already bundled in product-management if needed |
| Superpowers (obra/superpowers) | Replaces, not complements, mattpocock-skills. Its SessionStart hook injects a mandatory workflow into every task |
| GSD Core (open-gsd/gsd-core) | A second planner and orchestrator: 72 commands, 64 agents, about 28 hooks. Requires Node ≥24 (you have 22) |
| Serena (oraios/serena) | Usage ping on every start. Its prompt forbids the built-in Read/Edit, and it keeps its own memories. The VS Code diagnostics cover this project's size |
| Graphify (Graphify-Labs/graphify) | Writes to CLAUDE.md, hooks on Read/Grep/Bash. Little value for a repo this size |
| Understand Anything (Egonex-AI) | Onboarding tool for large unfamiliar codebases. Runtime pnpm and npx installs |
| wshobson/agents | 94 plugins, mostly markdown. Nothing needed now; one could be added later (e.g. database-design) |
| Firecrawl (official marketplace) | Web scraping. Needs a Firecrawl account; WebFetch/WebSearch cover research |
| Open SEO (every-app/open-seo) | Paid SEO data. Useful after launch for rank tracking |
| Planning with Files | Hooks on six events; a second planning system next to plan mode |
| RTK (rtk-ai/rtk) | Hook only filters Bash (most commands here run in PowerShell). Trimmed output hides debug detail |
| Ponytail, Karpathy Skills | Repeat Claude Code's own guidance. Ponytail adds hooks and a per-turn log |
| Motion AI kit (motiondivision/ai-kit) | GSAP is the animation library for new work. Revisit only if Motion stays in v1 |
| playwright-cli, context7, typescript-lsp | Covered by the Playwright MCP + playwright-core, Next.js's bundled docs (AGENTS.md) and VS Code diagnostics |

## Rejected (risk or conflict outweighs value)
| Candidate | Main reason |
|---|---|
| Taste (Leonxlnx/taste-skill) | Stop hook that can block finishing, POSIX-only. Pulls stand-in stock photos, against the real-photos rule |
| Impeccable (pbakaus/impeccable) | SessionStart, PostToolUse-on-every-edit and Stop hooks. Downloads a native binary; its Windows launcher is untested by its author. Telemetry on by default |
| Everything Claude Code (affaan-m/ECC) | 314 skills, 27 hooks on every tool and prompt, its own memory. Known Windows defects |
| Oh My ClaudeCode | 31 hooks, keyword-triggered modes, auto-allow permission hook. Setup can overwrite `~/.claude/CLAUDE.md` |
| GStack (garrytan/gstack) | Needs Bun. A 5,000-line setup script writes global hooks; sends code to Codex by default |
| GSD (archived original) | Archived; moved to GSD Core |
| Claude-Mem | 10 hook events and a background worker. Records every tool call (including secrets). Telemetry on; offers to disable built-in memory |
| Claude HUD | Status line only; the VS Code extension doesn't show status lines |
| Headroom | Proxies all API traffic, adds hooks, beacon on by default |
| Caveman | Always-on terse mode, conflicting with clear answers. Telemetry and optional cloud model routing |
| Three.js / R3F skills | No official skill. WebGL isn't justified for a footage-led school site on low-end phones |
| claude-seo (AgriciDaniel) | Hook on every edit, pip-installs Chromium, curl\|bash installers. marketingskills covers SEO without any of that |

## Libraries (project dependencies, not Claude tools: none installed yet)
| Library | When | Command |
|---|---|---|
| gsap, @gsap/react | When the GSAP build starts (all plugins are now free in `gsap`) | `npm i gsap @gsap/react` |
| @playwright/test | When the first end-to-end test is written | `npm i -D @playwright/test` (use the installed Chrome channel) |
| motion | Already in v1 (`motion` ^14.9) | Keep or replace; see project-workflow.md |
| three / @react-three/fiber | Not planned | n/a |

## Manual actions for you
1. **Approve the Playwright MCP once.** In the VS Code chat type `/mcp` (or run `claude` in a terminal in D:\RW), then approve "playwright".
2. **Security, outside this task:** `~/.claude/settings.json` → `permissions.allow` holds saved commands that contain database passwords in plain text, including the production read-only MySQL user. Remove those entries and change that password. I didn't edit them.
3. Optional: update mattpocock-skills through claude.ai (synced v1.2.3, upstream v1.3.2).
