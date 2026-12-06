# Portfolio Build Specification — "Quiet Signal"

> **Owner:** Surya Pamungkas · **Spec version:** 1.0 · **Date:** 2026-12-06
> **Purpose:** Single source of truth for an AI coding agent that will design, build, test, and ship a new personal portfolio website.
> **How to use:** Save as `AGENTS.md` (or `CLAUDE.md` / project instructions) in the repo root, or paste into the agent's system/project prompt. The agent must read the whole file before writing code.
> **Language note:** This spec is in English because coding agents follow technical English most reliably. Site copy language is defined in §6.9.

---

## Table of Contents

0. Agent Operating Contract
1. Product Brief
2. Reference Analysis & Originality Contract
3. Defect Register (everything that must be fixed)
4. Tech Stack & Architecture
5. Design System
6. Page Specifications
7. Motion & Interaction Specification
8. Component Inventory
9. Performance & Stability
10. Accessibility
11. SEO, Metadata & Sharing
12. Contact, Privacy & Security
13. QA, Testing & CI
14. Delivery Plan (Phases)
15. Master Definition of Done
16. Owner Content Intake
17. Appendix (kickoff prompt, banned patterns, glossary)

---

## 0. Agent Operating Contract

### 0.1 Mission

Build a portfolio website for a **Full Stack Developer building AI-powered products** that:

1. Matches the **interaction quality bar** of award-level portfolios (reference: `dennissnellenberg.com`) — rich animation, smooth scrolling, tactile interactive components.
2. Has its **own original identity** (concept in §2.3), not a re-skin of the reference.
3. Is **stable and smooth** on real devices, including mid-range phones — verified by measurement, not assumption.
4. **Fixes every defect** catalogued in §3, each with a recorded verification.

### 0.2 Priority order (conflict resolution)

When two requirements conflict, the higher item wins. Animation richness is achieved *inside* these constraints, via motion tiers (§7.1) — never by exceeding them.

1. **Accessibility & correctness** (WCAG 2.2 AA, truthful content)
2. **Stability** (no crashes, no jank, no layout shift, no memory leaks)
3. **Performance** (budgets in §9)
4. **Content truthfulness** (no invented facts)
5. **Originality** (§2)
6. **Animation richness & delight** (§7)
7. **Decorative flourishes**

### 0.3 Hard rules

**MUST NOT**

- **M1** Invent or embellish facts: projects, metrics, clients, testimonials, certifications, awards, job titles, dates. If data is missing, insert a clearly marked placeholder (§0.5) and log it in `docs/OWNER_TODO.md`.
- **M2** Copy code, copy text, images, project names, exact layout compositions, or the multilingual greeting list from the reference site. The reference is a *quality bar*, not a template (§2).
- **M3** Hide content behind JavaScript. All meaningful content must exist in the server-rendered HTML (§4.2).
- **M4** Set `maximum-scale`, `user-scalable=no`, or otherwise block zoom.
- **M5** Animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`) in scroll- or pointer-driven animations. Use `transform`, `opacity`, and (sparingly, measured) `clip-path`.
- **M6** Ship an animation without a reduced-motion fallback **and** a tier fallback (§7.1).
- **M7** Use `any` in TypeScript, disable ESLint rules without a comment, or leave `console.log` in production code.
- **M8** Expose secrets to the client. Server-only env vars must never be prefixed `NEXT_PUBLIC_`.
- **M9** Add a dependency without a one-line justification in `docs/DECISIONS.md` and a bundle-size check.
- **M10** Mark decorative text as headings, or leave design-tool layer names / lorem ipsum / `TODO(owner)` in production output (enforced by build checks, §13.3).
- **M11** Claim awards, badges ("Awwwards", "FWA", etc.), logos, or certifications without owner-provided proof and a verifiable link.

**MUST**

- **M12** Render a fully usable site with JavaScript disabled (no animation, all content visible and navigable).
- **M13** Reserve space for all media, fonts, and dynamic widgets so CLS stays ≤ 0.05.
- **M14** Clean up every animation, observer, listener, WebGL context, and timer on unmount.
- **M15** Wrap every experimental/heavy widget (WebGL, Lab experiments, command palette) in an error boundary with a graceful static fallback.
- **M16** Record evidence for each quality gate in `docs/QA_REPORT.md`.

### 0.4 Working protocol

1. Read this entire spec. Produce `docs/PLAN.md` (milestones, risks, open questions) **before** coding.
2. Do not stall on missing content. Proceed with flagged placeholders and keep `docs/OWNER_TODO.md` current.
3. Work phase by phase (§14). Commit small, with conventional commit messages. At the end of each phase run all gates (§13) and append results to `docs/QA_REPORT.md`.
4. Log every deviation from this spec in `docs/DECISIONS.md` (what, why, alternatives).
5. If the spec is ambiguous, choose the option that is **more accessible and more stable**, then log it.
6. Never claim "done" without running the gates. State what was verified and what could not be verified (e.g., real-device tests).

### 0.5 Placeholder legend

| Token | Meaning |
|---|---|
| `{{OWNER_*}}` | Value that only the owner can supply (see §16) |
| `TODO(owner)` | Inline marker; **production build must fail** if any remain |
| `[DRAFT]` | Suggested copy awaiting owner approval; may ship only after approval |
| `[VERIFY]` | Fact about a third-party tool/license/API the agent must confirm from official docs at implementation time |

---

## 1. Product Brief

### 1.1 Owner & positioning

| Field | Value |
|---|---|
| Display name | Surya Pamungkas |
| Searchable name variant | Nur Hidayat Surya Pamungkas `{{OWNER_CONFIRM}}` |
| Canonical role string | **Full Stack Developer building AI-powered products** `[DRAFT]` |
| Short role | Full Stack Developer & AI Engineer `{{OWNER_CONFIRM}}` |
| Domain | `{{OWNER_DOMAIN}}` (current: `suryapamungkas.vercel.app`; custom domain strongly recommended) |
| Primary language | English (site `lang="en"`); Indonesian version is a stretch goal (§14, Phase 6) |

**Positioning rule:** one role statement, defined once in `site.config.ts` (§4.4) and reused everywhere (title, meta, OG, JSON-LD, hero). Words like "enthusiast", "aspiring", "passionate about" are banned (§17.2) — they weaken the claim.

### 1.2 Audience & jobs-to-be-done

| Audience | What they need within 30 seconds |
|---|---|
| Recruiters / hiring managers | Role, stack, 2–3 strong projects with outcomes, availability, CV link |
| Freelance / startup clients | What problems the owner solves, proof, how engagement works, how to contact |
| Collaborators / peers | Technical depth (Lab, GitHub), writing/experiments |
| Awwwards-style reviewers | Craft: motion, transitions, micro-interactions, performance |

### 1.3 Success metrics

| Metric | Target |
|---|---|
| Lighthouse (mobile, throttled) | Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100 |
| Core Web Vitals (field/lab) | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.05 |
| Scroll/animation smoothness | ≥ 55 fps average on 4× CPU throttle (Chrome DevTools) for Tier A/B |
| Defect Register | 100% of items in §3 verified closed |
| Conversion | Contact intent actions (form submit, email copy, CV download) tracked cookielessly |

### 1.4 Non-goals

- No CMS in v1 (content lives in typed files / MDX in the repo).
- No user accounts, no comments.
- No heavy 3D scenes (no GLTF models) in v1.
- No auto-playing audio.

---

## 2. Reference Analysis & Originality Contract

### 2.1 What to learn from the reference (quality bar)

Study `dennissnellenberg.com` for **behavioral qualities**, then implement them your own way:

| Quality | Description |
|---|---|
| Smooth, inertial scrolling | Page feels weighted and continuous, not stepped |
| Orchestrated page transitions | Navigation is a choreographed event, not an instant swap |
| Preloader as brand moment | Short, intentional, ends in a hand-off to the hero |
| Typography-led hero | Huge type, strong hierarchy, minimal chrome |
| Tactile hover states | Magnetic buttons, text-roll links, cursor feedback |
| Project list with preview | Hovering a row reveals media; rows carry metadata (client, location, services, year) |
| Filterable work index | All / Design / Development style filter with counts |
| Menu overlay | Staggered link reveal, clear state |
| Footer as call-to-action | Large CTA, contact info, local time, socials |
| Restraint | Few pages, one clear action, no clutter |

### 2.2 What must NOT be carried over

- Any text, project name, image, or code from the reference.
- The reference's greeting-word preloader sequence and its exact composition.
- The reference's exact hero/list/footer layout compositions and ordering.
- The reference's flaws (see §3, R1–R11).

### 2.3 Original concept: "Quiet Signal"

**Narrative:** Full-stack engineering is the *grid* — structure, reliability, infrastructure. AI is the *signal* — a single, deliberate pulse of intelligence moving through it. The site is quiet and precise until the signal passes, then it responds.

**Visual motifs**

| Motif | Expression |
|---|---|
| The Grid | Fine dot/line grid, blueprint-like hairlines (1px, 12% opacity) |
| The Signal | One luminous accent color (`--c-accent`) that travels: preloader hand-off, page-transition leading edge, scroll thread, cursor pulse |
| Paper & Ink | Off-black canvas, warm off-white type, a serif-italic accent word per headline |
| Telemetry | Mono-spaced metadata (indices `01/06`, coordinates, local time, build date) |

**Signature elements** (each must exist and be original in execution)

| ID | Element | One-line description |
|---|---|---|
| S1 | **Nusantara Boot Sequence** (preloader) | Greetings in Indonesian regional languages resolve into the hero as a traveling signal dot — *not* the reference's word list. Details §7.5 |
| S2 | **Signal Field** | Hero WebGL dot-grid reacting to cursor and scroll; falls back to CSS/static (§7.6) |
| S3 | **Scroll Thread** | A single SVG line that draws down the home page connecting sections like a circuit trace (§7.3, A06) |
| S4 | **Signal Wipe** | Page transition: a clip-path sweep with a bright leading edge and a mono destination label (§7.4) |
| S5 | **Command Palette** (`⌘K` / `Ctrl+K`) | Site-wide keyboard-first navigation and actions (§7.8) |
| S6 | **Lab** | Small, real, interactive ML/graphics experiments (§6.6) |
| S7 | **Time Bridge** | Footer shows owner's local time *and* the visitor's offset ("you are 4 h behind me") (§6.1) |

### 2.4 Originality checklist (agent must self-verify)

- [ ] Palette, type pairing, and motif differ clearly from the reference.
- [ ] Hero composition, section order, and footer composition differ from the reference.
- [ ] At least 5 interactions (S1–S7) have no direct equivalent on the reference.
- [ ] No asset, string, or class name is borrowed from the reference.
- [ ] A reviewer shown both sites side by side would say "same quality bar, different author".

---

## 3. Defect Register (everything that must be fixed)

Each item has an ID, the finding, the binding requirement, and the **verification method** the agent must run and log in `docs/QA_REPORT.md`.

### 3.1 Findings on the reference site (must not be repeated)

| ID | Finding | Requirement | Verification |
|---|---|---|---|
| R1 | Design-tool layer names leaked into public text (e.g., "Oval + Oval + Oval + Oval Mask", "Combined Shape") | No design-layer text anywhere. Clean SVG exports with SVGO. Build-time lint fails on layer-name patterns (§13.3) | Run `pnpm check:content`; grep built HTML |
| R2 | Stale markers: footer "2022 Edition" vs. latest work 2024 | Year and "last updated" derived from build/content data; CI warns if newest entry is older than 12 months | Inspect footer; run `check:freshness` |
| R3 | `maximum-scale=1` blocks pinch-zoom | Viewport = `width=device-width, initial-scale=1` only | Playwright asserts viewport meta; manual pinch-zoom on a phone |
| R4 | Decorative words (preloader greetings, page names) rendered as `<h2>`; `<h4>` before `<h1>` | Decorative text is `<span aria-hidden="true">`. One `<h1>` per page, no skipped levels | axe + custom heading-outline test |
| R5 | No visible social proof, results, process, or pricing signals | Sections for outcomes, process, and engagement models (§6.2); testimonials only if real | Content review against §6.2 |
| R6 | Generic copy ("no nonsense, always on the cutting edge") | Copy guide + banned-phrase lint (§6.9, §17.2) | `check:copy` passes; owner review |
| R7 | Social link labelled "Twitter" | Label "X"; all external links `rel="noopener noreferrer me"` where identity links | Inspect markup |
| R8 | Email/phone in plain HTML (scrapable) | Email not present in static HTML; revealed on interaction + form fallback (§12.1) | `curl` the page, grep for `@` |
| R9 | One shared OG image for several pages | Per-route dynamic OG image, 1200×630, same-origin (§11.2) | Open each OG URL; validate in sharing debuggers |
| R10 | `notranslate` hint blocks browser translation | Do not set `notranslate`; set `lang` correctly | Inspect `<head>` |
| R11 | Duplicated list items for desktop/mobile variants | One DOM source per list; layout switched via CSS only | Test: link count per project = 1 |

### 3.2 Findings on the owner's current site (`suryapamungkas.vercel.app`)

| ID | Finding | Requirement | Verification |
|---|---|---|---|
| S1 | Body content invisible to non-JS crawlers (client-rendered shell) | SSG/RSC; all content in initial HTML (§4.2) | `curl -s URL` contains name, role, project titles; Playwright with JS disabled |
| S2 | `og:image` = GitHub avatar (square, third-party redirect) | Dedicated 1200×630 same-origin OG per route (§11.2) | Fetch OG URL → 200, correct size |
| S3 | Role wording inconsistent ("AI Engineer" vs "AI Engineer Enthusiast") | One canonical role string from `site.config.ts`; lint bans weak qualifiers | `check:copy` |
| S4 | Raw HTML `<title>` was only the name | Title template includes name and role in server HTML | `curl` + grep `<title>` |
| S5 | Obsolete `meta keywords`; no structured data | Omit keywords; add JSON-LD `Person` + `WebSite` + per-project `CreativeWork` (§11.3) | Rich Results / schema validator |
| S6 | Missing `og:site_name`, `og:locale`, `twitter:site` | Include all | Inspect `<head>` |
| S7 | Favicon set, `robots.txt`, sitemap unverified | Generate full icon set, `robots.ts`, `sitemap.ts` | Each URL returns 200 |
| S8 | PWA/mobile-app meta tags without manifest | Remove, or ship a real manifest + icons + safe-area handling | Inspect `<head>`; Lighthouse |
| S9 | `vercel.app` subdomain only | Custom domain, canonical to it, redirect old host (§14 Phase 6) | `curl -I` shows 308 → canonical |
| S10 | Depth of project/certification evidence unknown | Case-study schema requires problem, role, solution, outcome; certifications require issuer + verifiable URL/ID (§4.5) | Schema validation fails build if missing |
| S11 | *(Keep)* dark `color-scheme`, `theme-color`, canonical, viewport without zoom block | Preserve these good practices | Inspect `<head>` |

> **Target:** zero open items. If an item cannot be closed (e.g., domain not yet purchased), mark it `BLOCKED(owner)` with the reason in `docs/OWNER_TODO.md`.

---

## 4. Tech Stack & Architecture

### 4.1 Stack

> Pin exact versions in the lockfile. Use the latest **stable** major at implementation time and confirm APIs from official docs `[VERIFY]` — APIs below reflect the commonly documented patterns.

| Layer | Choice | Rules |
|---|---|---|
| Framework | **Next.js** (App Router, React Server Components) + **TypeScript strict** | SSG by default; no client-side-only rendering of content |
| Styling | **Tailwind CSS** + CSS variables for tokens (§5.2) | No inline style for tokens; no CSS-in-JS runtime |
| Animation engine | **GSAP** + `@gsap/react` (`useGSAP`) + ScrollTrigger (+ Flip, SplitText, DrawSVG, CustomEase as needed) | `[VERIFY]` current license terms at gsap.com before use. **One** animation library only — do not add Framer Motion/Motion |
| Smooth scroll | **Lenis** (`lenis`) driven by the GSAP ticker | Disabled in Tier C and for reduced motion; native touch scroll on mobile |
| WebGL | Raw **WebGL2** or **OGL** (small). Avoid three.js unless justified in DECISIONS.md | Lazy-loaded; one canvas; see §7.6 |
| Content | Typed TS data + **MDX** for case studies | Zod-validated at build |
| Forms | Server Action or Route Handler + **zod** + email provider (e.g., Resend) | Honeypot + rate limit (§12.1) |
| Fonts | `next/font` (self-hosted, subsetted) | `display: swap`, metric-adjusted fallback |
| Images | `next/image` (AVIF/WebP) | Explicit dimensions, `priority` only for LCP |
| Command palette | `cmdk` or custom ARIA combobox | Lazy-loaded |
| Analytics | Vercel Web Analytics + Speed Insights (cookieless) | No consent banner required if no cookies/PII `[VERIFY]` local regulations |
| Tests | Playwright, axe-core, Lighthouse CI, Vitest | §13 |
| Quality | ESLint, Prettier, `tsc --noEmit`, Husky + lint-staged | CI blocks on failure |
| Hosting | Vercel | Env vars via project settings |

### 4.2 Rendering strategy (fixes S1)

- Every page is **statically generated**; content is in the initial HTML.
- Animation is **progressive enhancement**: the server HTML is the final, readable state. JS adds motion.
- Hidden-until-revealed state is applied **only** when JS is active, with a failsafe:

```html
<!-- inline in <head>, before paint -->
<script>
  document.documentElement.classList.add('js');
  setTimeout(function () {
    if (document.documentElement.dataset.motion !== 'ready') {
      document.documentElement.classList.add('motion-failed');
    }
  }, 4000);
</script>
```

```css
/* Hidden state exists only when JS is on and motion has not failed */
html.js:not(.motion-failed) [data-reveal]:not([data-revealed]) {
  opacity: 0;
  transform: translateY(0.6em);
}
@media (prefers-reduced-motion: reduce) {
  html.js [data-reveal] { opacity: 1; transform: none; }
}
```

The motion engine sets `document.documentElement.dataset.motion = 'ready'` after successful boot.

### 4.3 Repository structure

```
.
├─ AGENTS.md                      # this spec
├─ docs/
│  ├─ PLAN.md  DECISIONS.md  OWNER_TODO.md  QA_REPORT.md
├─ public/                        # static assets, resume.pdf, favicons
├─ scripts/
│  ├─ check-content.ts            # layer names, placeholders, lorem
│  ├─ check-copy.ts               # banned phrases, role consistency
│  └─ check-freshness.ts
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx  globals.css  not-found.tsx  error.tsx  loading.tsx
│  │  ├─ (site)/page.tsx          # Home
│  │  ├─ (site)/work/page.tsx
│  │  ├─ (site)/work/[slug]/page.tsx
│  │  ├─ (site)/about/page.tsx
│  │  ├─ (site)/lab/page.tsx
│  │  ├─ (site)/contact/page.tsx
│  │  ├─ opengraph-image.tsx  sitemap.ts  robots.ts  manifest.ts(optional)
│  │  └─ api/contact/route.ts     # or Server Action
│  ├─ components/
│  │  ├─ layout/    Header, MenuOverlay, Footer, SkipLink, LocalTime
│  │  ├─ motion/    MotionProvider, SmoothScroll, TransitionProvider,
│  │  │             TransitionLink, Preloader, Cursor, Reveal, Marquee,
│  │  │             MagneticButton, TextRoll, ScrollThread
│  │  ├─ webgl/     SignalField, webgl-utils
│  │  ├─ work/      ProjectList, ProjectRow, ProjectPreview, ProjectFilter
│  │  ├─ case/      CaseHero, CaseMeta, CaseSection, CaseMedia, CaseMetrics, NextProject
│  │  ├─ lab/       LabShell, DecisionBoundary, SignalTuner
│  │  ├─ cmdk/      CommandPalette
│  │  └─ ui/        Button, Link, Tag, Toast, Skeleton, ErrorBoundary, Icon
│  ├─ content/
│  │  ├─ site.config.ts  projects/*.mdx  experience.ts  certifications.ts  lab.ts
│  ├─ lib/
│  │  ├─ motion/    tiers.ts  lenis.ts  eases.ts  gsap.ts  fps-probe.ts
│  │  ├─ seo/       metadata.ts  jsonld.ts
│  │  └─ utils/     cn.ts  time.ts  env.ts
│  └─ styles/       tokens.css
├─ tests/           e2e/*.spec.ts  unit/*.test.ts
├─ lighthouserc.json  playwright.config.ts  next.config.ts
└─ .github/workflows/ci.yml
```

### 4.4 Single source of truth: `site.config.ts`

```ts
export const siteConfig = {
  name: 'Surya Pamungkas',
  nameVariants: ['Nur Hidayat Surya Pamungkas'], // {{OWNER_CONFIRM}}
  role: 'Full Stack Developer building AI-powered products', // [DRAFT]
  roleShort: 'Full Stack Developer & AI Engineer',           // {{OWNER_CONFIRM}}
  description:
    'Portfolio of Surya Pamungkas — full stack developer building AI-powered web products. Selected work, case studies, and interactive experiments.', // [DRAFT]
  url: process.env.NEXT_PUBLIC_SITE_URL!,        // canonical, no trailing slash
  timezone: 'OWNER_IANA_TIMEZONE',                // {{OWNER_TIMEZONE}} e.g. 'Asia/Jakarta'
  availability: { status: 'open' as 'open' | 'limited' | 'closed', updated: 'YYYY-MM' }, // {{OWNER_*}}
  socials: [
    // { label: 'GitHub', href: 'https://github.com/suryapamungkas', rel: 'me' },
    // { label: 'LinkedIn', href: '...', rel: 'me' },
    // { label: 'X', href: '...', rel: 'me' },   // label "X", never "Twitter"
  ],
  emailEnvKey: 'CONTACT_TO_EMAIL', // server-only; never rendered in static HTML
} as const;
```

Every title, description, OG image, JSON-LD, hero eyebrow, and footer string must read from this object. `check:copy` fails if the role string is hard-coded elsewhere.

### 4.5 Content model (zod-validated; build fails on invalid data)

```ts
export const ProjectSchema = z.object({
  slug: z.string(),
  title: z.string(),
  year: z.number().int(),
  client: z.string(),                 // or 'Personal project'
  location: z.string().optional(),
  services: z.array(z.enum(['Design', 'Frontend', 'Backend', 'AI/ML', 'Cloud', 'Research'])),
  type: z.enum(['product', 'client', 'research', 'experiment']),
  summary: z.string().max(200),
  role: z.string(),                   // what the OWNER personally did
  problem: z.string(),
  solution: z.string(),
  outcome: z.string(),                // measured result or honest qualitative result
  metrics: z.array(z.object({ label: z.string(), value: z.string(), source: z.string() })).optional(),
  stack: z.array(z.string()),
  links: z.object({ live: z.string().url().optional(), repo: z.string().url().optional(), paper: z.string().url().optional() }),
  media: z.object({ cover: MediaSchema, preview: MediaSchema.optional(), gallery: z.array(MediaSchema).optional() }),
  accent: z.string().regex(/^#([0-9a-f]{6})$/i).optional(), // per-project hover tint
  featured: z.boolean().default(false),
  order: z.number(),
});

export const CertificationSchema = z.object({
  name: z.string(), issuer: z.string(), issued: z.string(), // YYYY-MM
  credentialUrl: z.string().url(),                           // REQUIRED: must be verifiable
  credentialId: z.string().optional(),
});
```

`MediaSchema` requires `src`, `alt` (non-empty, descriptive), `width`, `height`, and optional `blurDataURL`. **No media without alt text.**

### 4.6 Information architecture

| Route | Purpose | Notes |
|---|---|---|
| `/` | Home: hero, intro, selected work, capabilities, process, proof, certifications, Lab teaser, CTA | Max ~7 viewport-heights on desktop |
| `/work` | Full index with filter + hover preview | URL-synced filter `?type=` |
| `/work/[slug]` | Case study | Static params from content |
| `/about` | Story, timeline, skills (grouped, not bars), certifications, CV | |
| `/lab` | Interactive experiments | Each lazy-loaded, error-bounded |
| `/contact` | Form + direct contact + availability | Also reachable via footer CTA |
| `/404` | Branded not-found | Playful but accessible |
| `/resume.pdf` | CV (owner supplied) | Linked, tracked as event |

---

## 5. Design System

### 5.1 Principles

1. **Quiet by default, expressive on interaction.** Static states are calm; motion carries emphasis.
2. **Type first.** Hierarchy is made with scale and weight, not boxes.
3. **One accent.** The signal color is rare; its appearance always means "something is happening / is clickable".
4. **Consistency of motion.** All animations draw from the same tokens (§5.2).

### 5.2 Tokens (`tokens.css`)

```css
:root {
  color-scheme: dark;

  /* Color — verify contrast ≥ 4.5:1 (text) / 3:1 (UI) with an automated check */
  --c-bg:        #030303;
  --c-surface-1: #0b0b0c;
  --c-surface-2: #141415;
  --c-line:      rgb(236 233 226 / 0.12);
  --c-text:      #ece9e2;
  --c-text-dim:  #9a978f;
  --c-accent:    #c8ff4a;   /* "signal" */
  --c-accent-ink:#0a0f00;   /* text on accent */
  --c-danger:    #ff6b5a;
  --c-focus:     #c8ff4a;

  /* Type */
  --font-display: var(--font-instrument-serif), 'Times New Roman', serif;
  --font-sans:    var(--font-geist-sans), system-ui, sans-serif;
  --font-mono:    var(--font-geist-mono), ui-monospace, monospace;

  --fs-display: clamp(3.25rem, 1.2rem + 9.5vw, 12rem);
  --fs-h1:      clamp(2.5rem, 1.4rem + 5vw, 6rem);
  --fs-h2:      clamp(2rem, 1.3rem + 3vw, 4rem);
  --fs-h3:      clamp(1.5rem, 1.2rem + 1.2vw, 2.25rem);
  --fs-body:    clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --fs-small:   0.875rem;
  --fs-mono:    0.8125rem;
  --lh-tight: 0.95; --lh-snug: 1.15; --lh-body: 1.6;

  /* Space (4px base) */
  --s-1: .25rem; --s-2: .5rem; --s-3: .75rem; --s-4: 1rem; --s-6: 1.5rem;
  --s-8: 2rem;  --s-12: 3rem; --s-16: 4rem; --s-24: 6rem; --s-32: 8rem;
  --section-y: clamp(6rem, 4rem + 10vw, 12rem);
  --gutter: clamp(1rem, 2vw, 2rem);
  --container: 1600px;

  /* Radius */
  --r-sm: 6px; --r-md: 12px; --r-pill: 999px;

  /* Z-index scale */
  --z-base: 0; --z-thread: 1; --z-content: 10; --z-header: 50;
  --z-menu: 60; --z-cursor: 70; --z-palette: 80; --z-transition: 90; --z-preloader: 100;

  /* Motion */
  --ease-out-expo:   cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-quart: cubic-bezier(0.76, 0, 0.24, 1);
  --ease-out-quad:   cubic-bezier(0.25, 0.46, 0.45, 0.94);
  --dur-micro: 150ms; --dur-fast: 240ms; --dur-base: 480ms;
  --dur-slow: 720ms;  --dur-page: 1000ms;
}
```

GSAP equivalents: `expo.out`, `power4.inOut`, `power2.out`. Never hard-code durations/eases in components; import from `lib/motion/eases.ts`.

### 5.3 Typography rules

- **Display:** *Instrument Serif* (regular + italic) — one italic accent word per major headline.
- **Body/UI:** *Geist* (variable). **Meta/index/labels:** *Geist Mono*, uppercase optional, letter-spacing `0.02em`.
- If a font is unavailable via `next/font`, choose an open-licensed equivalent and log it.
- Max measure: 65ch for paragraphs. Never center long text.
- Use `text-wrap: balance` for headings and `text-wrap: pretty` for paragraphs.

### 5.4 Layout & breakpoints

- Mobile-first. Breakpoints: `480 / 768 / 1024 / 1280 / 1536`.
- 12-column grid (4 on mobile), gutter `var(--gutter)`, container max `var(--container)`.
- Use `svh`/`dvh` (not `100vh`) for full-height sections to avoid mobile browser-bar jumps.
- Safe-area insets respected for fixed elements (`env(safe-area-inset-*)`).

### 5.5 Imagery & media

- Project media: cover (16:10), optional preview (portrait or 4:5), gallery. Provide `blurDataURL` placeholders.
- Video: `muted loop playsInline preload="metadata"` with poster; each ≤ 1.5 MB; autoplay only when in viewport; pause offscreen; no autoplay under Tier C or Save-Data.
- Portrait photo: owner-supplied; if absent use a typographic monogram (not a stock photo).

### 5.6 Focus, cursor, selection

- `:focus-visible` ring: 2px `--c-focus`, 3px offset, never removed.
- `::selection` uses the accent.
- Custom cursor is an *enhancement* (§7.7) and **never hides the native cursor globally**.

---

## 6. Page Specifications

### 6.1 Global shell

**Header** (fixed; hides on scroll-down, reappears on scroll-up via `transform`)

- Left: monogram wordmark "SP" (original SVG, `aria-label="Surya Pamungkas — home"`).
- Center/right (≥ 1024px): `Work · About · Lab · Contact`, plus a `⌘K` hint button that opens the command palette.
- < 1024px: "Menu" button opening `MenuOverlay`.
- Skip link "Skip to content" is the first focusable element.

**MenuOverlay:** full-screen dialog (`role="dialog"`, `aria-modal`), focus trap, `Esc` closes, links stagger in (A08), body scroll locked (Lenis stop), focus returns to trigger on close.

**Footer** (every page)

- Large CTA headline (display font) + primary button "Start a conversation".
- Email: **copy-to-clipboard button** (not present in static HTML — §12.1) + link to `/contact`.
- **Time Bridge (S7):** "It's `HH:MM` for me (`{{TZ_ABBR}}`). You're `N h ahead/behind`." Uses `Intl.DateTimeFormat` with `siteConfig.timezone`; rendered after mount; reserved width to avoid CLS; updates each minute (not each second); `aria-live="off"`.
- Socials from config (`rel="me noopener noreferrer"`).
- Meta line: `© {currentYear}` · `Last updated {YYYY-MM}` · "Built with Next.js". Year and date from build data (fixes R2).

### 6.2 Home (`/`)

Sections in order. Each section has `data-section` for the Scroll Thread anchor points.

| # | Section | Content & behavior |
|---|---|---|
| 1 | **Hero** | Eyebrow (mono): `Surya Pamungkas — Full Stack Developer` · `<h1>` name in display type with one italic word · one-line statement (≤ 18 words) · scroll cue · availability pill (from config). Background: Signal Field (S2). Primary CTA "See selected work" + secondary "Get in touch" (both magnetic). |
| 2 | **Intro statement** | 2–3 sentence paragraph, large type; words brighten progressively on scroll (A05). Plain-language: what the owner builds and for whom. |
| 3 | **Selected work** | 4–6 featured projects as `ProjectList` (index, title, services, year, location). Hover preview (A07). "All work (N)" link → `/work`. |
| 4 | **Capabilities** | Three columns: *Product Engineering* (React/Next.js · Laravel/FastAPI), *AI & Data* (ML/classification, integrations), *Cloud & Delivery*. Each lists concrete tools **and links to a project that proves it**. |
| 5 | **Process** | 4 steps (e.g., Understand → Design → Build → Ship & Learn) with one honest sentence each and a typical timeframe `{{OWNER_CONFIRM}}`. |
| 6 | **Proof** *(conditional)* | Metrics strip (counters, A12) and/or testimonials. **Render only if real data exists**; otherwise omit the section entirely (no empty shells). |
| 7 | **Certifications** | Compact list/strip; each links to its verification URL. |
| 8 | **Lab teaser** | One live mini-experiment or animated preview linking to `/lab`. |
| 9 | **CTA** | Large statement + contact actions + availability + resume download. Leads into footer. |

**Engagement models** (answers R5): a short block under Process or in `/contact` listing how work happens (project-based, contract, full-time) and, **if the owner chooses**, "typical starting points" `{{OWNER_DECISION}}`. Never invent prices.

### 6.3 Work index (`/work`)

- `<h1>`: "Selected work" `[DRAFT]` with total count.
- Filter chips: `All · Product · Client · Research · Experiment` (derived from data) with counts. Implementation: buttons with `aria-pressed`; URL-synced; reordering uses GSAP **Flip** (A09) — no duplicate DOM nodes.
- Row columns: Index · Title · Services · Location · Year. On mobile rows collapse to stacked layout with an inline thumbnail (no cursor preview).
- Hover/focus preview: single shared `ProjectPreview` element following the cursor (A07). Keyboard focus on a row shows the preview anchored to the row.

### 6.4 Case study (`/work/[slug]`)

1. **Hero:** title, one-line summary, meta grid (Client · Year · Role · Services · Stack), live/repo links.
2. **Cover media** (full-bleed, parallax ≤ 8%, A11).
3. **Problem → Solution → Outcome** as three sections with sticky section labels.
4. **Key decisions** (2–4 bullets: what was hard, what was chosen, why).
5. **Metrics** (if present) with `source` shown in small text.
6. **Gallery** (2-up / full-bleed alternating).
7. **Next project** (large link; hover transition A10).
- JSON-LD `CreativeWork` (§11.3). Heading order strictly h1 → h2 → h3.

### 6.5 About (`/about`)

- Portrait or monogram, short honest bio (3 short paragraphs max): background, how the owner works, what they're exploring now.
- **Timeline:** education, experience, publications (e.g., the published research on classification/predictive models `{{OWNER_CONFIRM details + link}}`).
- **Skills:** grouped lists (Frontend, Backend, AI/Data, Cloud/DevOps, Design). **No progress bars or percentage skill meters.**
- **Certifications:** same list as home, expanded, with issuer/date/link.
- CTA: Download CV + Contact.

### 6.6 Lab (`/lab`)

Each experiment is a lazy-loaded client component with an error boundary, keyboard operability, and a text description of what it demonstrates.

| ID | Experiment | Behavior |
|---|---|---|
| L1 | **Decision Boundary Playground** | User clicks to add points of 2–3 classes; an in-browser classifier (k-NN or logistic regression) retrains instantly and paints the decision regions on a canvas. Includes "reset", "random data", and keyboard point placement. Pure client-side, no network. |
| L2 | **Signal Field Tuner** | Sliders (density, noise scale, pointer force, speed) drive the hero shader live; "copy config" button. Reuses `SignalField`. |
| L3 | **Ask the Portfolio** *(OPTIONAL, feature-flagged OFF by default)* | Server-side LLM Q&A grounded only in the site's own content, with streaming, strict rate limiting, prompt-injection guard, no client keys. Ship only after owner opts in. |

### 6.7 Contact (`/contact`)

- `<h1>` "Let's talk" `[DRAFT]`, availability line, response-time expectation `{{OWNER_CONFIRM}}`.
- Form: name, email, message, optional "What are you looking for?" (select), honeypot, optional Turnstile `[VERIFY]`.
- States: idle → submitting → success / error with `aria-live="polite"`; preserve input on error.
- Alternatives: copy-email button, LinkedIn/GitHub, resume download.

### 6.8 System pages

- **404:** short message + the Signal Field in "lost" mode (signal dot wanders) + links home/work. `role="alert"` not needed.
- **error.tsx / global-error:** friendly message, "Try again" button, static layout (no animation dependency).
- **loading.tsx:** minimal skeletons that match final layout (no CLS).

### 6.9 Copywriting guide

**Voice:** direct, specific, calm, human. First person singular. Short sentences. Evidence over adjectives.

**Rules**

- Lead with the outcome for the reader, then the method.
- Every claim has a proof point nearby (project, number, link) or is removed.
- Use concrete nouns/verbs: "cut report generation from 40 min to 3" beats "optimized workflows" — **but only with real numbers**.
- No filler. No buzzword stacks.

**Hero statement candidates** `[DRAFT — owner picks one]`

1. "I build web products with intelligence built in — from interface to inference."
2. "Full-stack engineering, with a signal of AI where it actually helps."
3. "Fast interfaces, reliable back-ends, and machine learning that earns its place."

**Banned patterns** are in §17.2 and enforced by `check:copy`.

---

## 7. Motion & Interaction Specification

### 7.1 Principles & motion tiers

**Principles:** motion explains, never decorates alone · everything is interruptible · one global clock (GSAP ticker) · measure, don't guess.

| Tier | Who gets it | What changes |
|---|---|---|
| **A — Full** | Capable devices, no preference against motion | Everything in this section |
| **B — Lite** | Low-power / small-memory / Save-Data / sustained low FPS | No WebGL (CSS dot-grid fallback), no Scroll Thread draw (static), simplified transitions (fade + slight translate), no cursor follower, no parallax, fewer stagger elements |
| **C — Calm** | `prefers-reduced-motion: reduce` | No smooth-scroll, no parallax, no wipe; opacity-only crossfades ≤ 150 ms; marquee paused; videos not autoplayed; all content immediately visible |

**Detection (`lib/motion/tiers.ts`)**

```ts
export type MotionTier = 'A' | 'B' | 'C';

export function detectInitialTier(): MotionTier {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'C';
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return 'B';
  if ((nav.hardwareConcurrency ?? 8) <= 4) return 'B';
  if ((nav.deviceMemory ?? 8) <= 4) return 'B';
  return 'A';
}
```

**Runtime FPS probe (`fps-probe.ts`):** during the preloader, sample ~45 frames via `gsap.ticker`. If the median frame time implies < 45 fps, downgrade A → B. Continue lightweight monitoring; if a 2 s window averages < 40 fps, downgrade once and stop the heavy effects. Never upgrade mid-session. Respond live to changes in the `prefers-reduced-motion` media query.

`MotionProvider` exposes `{ tier, reduced }` via context; components subscribe instead of re-detecting.

### 7.2 Smooth scroll + GSAP integration (single RAF loop)

```ts
// lib/motion/lenis.ts  [VERIFY] against current Lenis + GSAP docs
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function createSmoothScroll() {
  const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(tick); lenis.destroy(); };
}
```

Rules:
- Create once in `SmoothScroll` provider; destroy on unmount.
- **Do not** enable Lenis for touch (native momentum scrolling is better) or in Tier C.
- `lenis.stop()` while menu/palette/modal is open; `lenis.start()` on close.
- Anchor links and `scroll-padding-top` must work; keyboard scrolling (Space, PageDown, Home/End) must work.
- After fonts load and after route transitions, call `ScrollTrigger.refresh()`.
- Add Lenis's recommended CSS (`html.lenis`, `.lenis-stopped`, etc.) `[VERIFY]`.

### 7.3 Animation catalog

All durations/eases come from tokens. "Fallback B/C" describes behavior in lower tiers.

| ID | Name | Trigger | Properties | Spec | Fallback B / C |
|---|---|---|---|---|---|
| A01 | **Boot sequence** | First load per session | clip-path, transform, opacity | §7.5 | B: shorter, no counter / C: skipped |
| A02 | **Hero headline reveal** | After preloader | per-line `yPercent 110→0`, mask via `overflow:clip` | SplitText by lines; stagger 0.08; 0.9 s `expo.out` | B: fade-up / C: static |
| A03 | **Signal Field** | Hero in view | WebGL uniforms | §7.6 | B: CSS dot-grid + slow gradient drift / C: static grid |
| A04 | **Section title reveal** | Enter viewport (top 85%) | `yPercent`, `opacity` | SplitText lines, stagger 0.06, 0.8 s | B: fade / C: none |
| A05 | **Word-by-word statement** | Scrubbed with scroll | per-word `opacity .2→1` | ScrollTrigger scrub 0.5; start `top 80%` end `bottom 40%` | B: whole block fades in / C: full opacity |
| A06 | **Scroll Thread** | Scrub across Home | SVG `stroke-dashoffset` | One `<path>` (aria-hidden, `pointer-events:none`); nodes at each `data-section`; accent dot travels the head; path rebuilt on debounced resize | B: static line / C: hidden |
| A07 | **Project hover preview** | Pointer over row / focus | `x`,`y` via `gsap.quickTo`, `clip-path` reveal, `scale 1.08→1` | Single shared preview element; lerp 0.18; show image after `decode()`; hide on leave | B: no follow, fixed thumbnail / C: no preview (inline thumb) |
| A08 | **Menu stagger** | Menu open/close | `yPercent`, `opacity` | Links stagger 0.06; backdrop clip-path; reversible timeline | B: fade / C: instant |
| A09 | **Filter reflow** | Filter change | Flip: position/opacity | `Flip.from` 0.6 s `expo.out`; absolute-free; honors reduced motion | B: crossfade / C: instant |
| A10 | **Next-project takeover** | Hover/click on next link | `clip-path`, `scale` | Fills viewport then navigates via `TransitionLink` | B/C: standard link |
| A11 | **Media parallax** | Scrub | `yPercent ±8` | `ScrollTrigger` scrub true; `will-change: transform` only while active | B/C: off |
| A12 | **Metric counters** | Enter viewport once | numeric text | `gsap.to` with `snap`; tabular-nums; final value in DOM from start (SSR) | B: instant / C: instant |
| A13 | **Magnetic buttons** | Pointer within radius 80 px | `x`,`y` | `quickTo` strength 0.25–0.35; reset on leave; fine pointers only | B/C: off |
| A14 | **Text roll links** | Hover / focus-visible | `yPercent` of duplicate span | Duplicate text is `aria-hidden`; 0.4 s `expo.out` | C: underline fade |
| A15 | **Marquee** | Continuous | `xPercent` | CSS or GSAP loop; pauses on hover, `visibilitychange`, and in Tier C | C: static list |
| A16 | **Header hide/show** | Scroll direction | `translateY` | Threshold 8 px; always visible at top and when focus is inside | C: always visible |
| A17 | **Signal Wipe** | Route change | clip-path + leading edge | §7.4 | B: fade / C: 150 ms crossfade |
| A18 | **Cursor** | Pointer move | `x`,`y`, `scale`, label | §7.7 | B/C: off |
| A19 | **Command palette** | `⌘K`/`Ctrl+K` | `opacity`, `scale .98→1` | §7.8 | C: instant |
| A20 | **Time Bridge tick** | Minute change | text swap | Cross-fade digits; no layout shift | C: instant |
| A21 | **Image mask reveal** | Enter viewport | `clip-path inset(0 0 100% 0)→0` | 1.0 s `expo.out`; media decoded first | B: fade / C: none |

### 7.4 Page transition — "Signal Wipe" (S4)

**Visual:** a full-screen layer (`--z-transition`) with `--c-bg` fill is revealed by a `clip-path` sweeping bottom→top (cover phase); a 2 px accent line rides the leading edge; a mono label shows the destination (`→ Work`, `→ Case 03`); after the new route mounts, the layer continues sweeping upward off-screen (reveal phase).

**Timing (Tier A):** cover 600 ms `power4.inOut` → hold until route ready → reveal 700 ms `power4.inOut`. Total perceived ≤ 1.3 s. Navigation must never wait longer than necessary.

**State machine**

```
idle ──click──▶ covering ──covered──▶ navigating ──routeReady──▶ revealing ──done──▶ idle
   ▲                 │                     │                          │
   └──── interrupt / failsafe (3 s) / popstate / reduced motion ◀─────┘
```

**Implementation requirements**

1. `TransitionLink` intercepts internal link clicks (ignore modifier keys, `target`, downloads, external, same-URL); calls `router.prefetch` on hover/focus/viewport entry.
2. `TransitionProvider` runs the cover timeline, then `router.push` inside `startTransition`; waits for pathname change **and** a `useLayoutEffect` "page ready" signal; then runs reveal.
3. **Failsafe:** if the route is not ready within 3 s, force the reveal so the user is never stuck.
4. **Back/forward (popstate):** use a short fade (≤ 250 ms), not the full wipe.
5. On each transition: kill old ScrollTriggers/tweens (via `gsap.context().revert()` in page components), `lenis.scrollTo(0, { immediate: true })`, then `ScrollTrigger.refresh()`.
6. **Accessibility:** after the reveal, move focus to the new page's `<h1>` (`tabIndex={-1}`), update `document.title`, and announce the new page in a polite `aria-live` region. The transition layer is `aria-hidden` and `inert`.
7. Tier C: skip the wipe; use an opacity crossfade ≤ 150 ms (or none).
8. `[OPTIONAL]` Use the View Transitions API as a progressive enhancement only if it passes all of the above; otherwise ignore. A vetted library (e.g., `next-transition-router`) is acceptable if it meets every point `[VERIFY]`.

### 7.5 Boot sequence / Preloader (S1, original)

**Rules**

- Plays **once per session** (`sessionStorage`), only in Tier A/B, and never for crawlers or when JS is off.
- **Never delays hydration or data loading** — purely visual overlay. Maximum duration 2.4 s; minimum 1.2 s.
- Progress is **real**: resolves when `document.fonts.ready` + hero critical media are decoded (with a 2.4 s cap). No fake percentage counters.
- Overlay is `aria-hidden` + `inert`; text inside is `<span>`, never headings (R4).

**Sequence (Tier A)**

1. Mono label bottom-left: `booting portfolio…`.
2. Center: greeting words cycle quickly (≈ 220 ms each) in **Indonesian regional languages** — suggested `{{OWNER_CONFIRM spelling & choice}}`: *Halo* (Indonesian) · *Sugeng rawuh* (Javanese) · *Wilujeng sumping* (Sundanese) · *Om Swastiastu* (Balinese) · *Horas* (Batak) · *Hello* (English). Configurable array in `site.config.ts`.
3. A single accent dot sits under the word and travels left→right as real progress completes.
4. Hand-off: the dot expands into the hero's Signal Field origin point while the overlay clip-paths away upward (continues the Signal Wipe language).

Tier B: shorter (≈ 1 s), a single greeting + dot. Tier C: skipped.

### 7.6 Signal Field — hero WebGL (S2)

**Visual:** a fine dot grid (≈ 1 dot per 14–18 CSS px) rendered in a fragment shader. Dots displace/brighten with low-frequency noise; the pointer creates a soft ripple; scroll progress dims the field; a faint "signal" pulse travels periodically along a diagonal. Accent color only on the pulse and ripple crest; base dots at ~12–18% text color.

**Technical requirements**

- Single full-screen triangle, **no geometry**, one draw call, fragment-shader only. Uniforms: `uTime, uPointer, uResolution, uScroll, uDensity, uNoise, uForce`.
- Lazy-load the chunk after the hero text is painted (`requestIdleCallback` / dynamic import). **Never block LCP.**
- `devicePixelRatio` clamp: `min(dpr, 1.5)`; render scale auto-reduces (down to 0.75) if frame time > 20 ms for 1 s.
- Pause when: hero off-screen (`IntersectionObserver`), tab hidden (`visibilitychange`), Tier ≠ A. Resume smoothly.
- Handle `webglcontextlost` / `webglcontextrestored`; on failure swap to the CSS fallback without layout shift.
- Canvas is `aria-hidden`, `pointer-events: none`, positioned behind content, with a CSS-gradient/dot-grid placeholder in SSR HTML so first paint is identical.
- Budget: ≤ 40 KB gzipped for the chunk; ≤ 2 ms GPU/frame on a mid-range device `[measure]`.
- Mobile: lower density, no pointer ripple; scroll-driven pulse only.

### 7.7 Cursor (A18)

- Enabled only for `(hover: hover) and (pointer: fine)` and Tier A.
- A 10 px ring follows the pointer via `quickTo` (lerp ~0.2). **Native cursor remains visible.**
- States: `default` · `link` (scale 1.8) · `project` (expands to 72 px with label "View") · `text` (hidden) · `disabled`.
- No `mix-blend-mode` (costly); use solid accent with opacity.
- Hidden when the pointer leaves the window or when a dialog is open.

### 7.8 Command palette (S5, A19)

- Open: `⌘K` / `Ctrl+K`, header button, and `/` when not typing in an input.
- Contents (grouped): **Navigate** (pages), **Projects** (all case studies, fuzzy matched on title/stack/services), **Actions** (Copy email, Download CV, Open GitHub/LinkedIn, Toggle reduced effects).
- ARIA: dialog with combobox/listbox pattern; arrow keys, `Enter`, `Esc`; focus trap; results count announced politely.
- Lazy-loaded on first open or idle; error-bounded.
- "Toggle reduced effects" lets users force Tier C regardless of device (persisted in `localStorage`).

### 7.9 Reduced motion & fallbacks (reference implementation)

```ts
// Use gsap.matchMedia to scope animations per preference
import { gsap } from 'gsap';

const mm = gsap.matchMedia();
mm.add(
  { full: '(prefers-reduced-motion: no-preference)', calm: '(prefers-reduced-motion: reduce)' },
  (ctx) => {
    const { full } = ctx.conditions as { full: boolean };
    if (!full) { gsap.set('[data-reveal]', { clearProps: 'all', opacity: 1 }); return; }
    // ...register full animations here; cleanup is automatic on revert
  }
);
```

### 7.10 React + GSAP integration rules (stability)

1. Use `useGSAP(() => {...}, { scope: ref, dependencies: [...], revertOnUpdate: true })`; never create tweens in bare `useEffect` without `gsap.context`.
2. Never query the whole document; scope selectors to `ref`.
3. Create ScrollTriggers inside the same context so they are killed on unmount/route change.
4. Never `setState` from `onUpdate` per frame. Mutate DOM/refs inside GSAP.
5. Batch reads before writes; no `getBoundingClientRect` inside per-frame callbacks (cache on resize).
6. `will-change` is added right before an animation and removed after (never permanent on many elements).
7. Debounce resize handlers (≈ 150 ms) and call `ScrollTrigger.refresh()` once.
8. Avoid `content-visibility: auto` on sections measured by ScrollTrigger unless you pass explicit intrinsic sizes.
9. All listeners use `{ passive: true }` where applicable and are removed on cleanup.

---

## 8. Component Inventory

All components are typed, documented with a short JSDoc, and have keyboard/reduced-motion behavior defined. `S` = server component, `C` = client component.

| Component | Type | Key props | Behavior / notes |
|---|---|---|---|
| `MotionProvider` | C | `children` | Detects tier, exposes `{tier, reduced}`, FPS probe, sets `data-motion="ready"` |
| `SmoothScroll` | C | – | Creates/destroys Lenis (§7.2); stops/starts via context |
| `TransitionProvider` | C | – | State machine §7.4; hosts transition layer and aria-live region |
| `TransitionLink` | C | `href`, `label?`, `prefetch?` | Intercepts clicks; supports modifier keys; falls back to normal navigation if the provider is unavailable |
| `Preloader` | C | `greetings: string[]` | §7.5; session-gated; `aria-hidden` |
| `Header` | C | – | Hide/show on scroll; palette trigger; menu button |
| `MenuOverlay` | C | `open`, `onClose` | Dialog, focus trap, staggered links |
| `Footer` | S + C islands | – | CTA, email-copy, `LocalTime`, socials, build meta |
| `LocalTime` | C | `timeZone` | Hydration-safe; shows owner time + visitor offset; reserved width |
| `Cursor` | C | – | §7.7; self-disables on coarse pointers/Tier C |
| `Reveal` | C | `as`, `variant: 'lines' \| 'words' \| 'fade' \| 'mask'`, `delay?` | Wraps text/media; SSR-visible; split after fonts ready; reverts split on unmount |
| `MagneticButton` | C | `href?`, `onClick?`, `variant`, `children` | Renders a real `<a>`/`<button>`; magnetic only for fine pointers |
| `TextRoll` | S/C | `children` | CSS-first hover roll; duplicate text `aria-hidden` |
| `Marquee` | C | `items`, `speed`, `pauseOnHover` | Pauses offscreen/hidden/Tier C; items duplicated with `aria-hidden` clones |
| `ScrollThread` | C | – | §7.3 A06; computes path from `[data-section]` anchors |
| `SignalField` | C | `density?`, `noise?`, `force?`, `fallback` | §7.6; lazy; error-bounded |
| `ProjectList` | S | `projects`, `variant: 'featured' \| 'all'` | Single DOM list; semantic `<ul>` |
| `ProjectRow` | C | `project`, `index` | Link wraps row; focus/hover drive `ProjectPreview` |
| `ProjectPreview` | C | – | One shared floating element (A07); respects tiers |
| `ProjectFilter` | C | `types`, `value`, `onChange` | `aria-pressed` buttons; URL-synced; Flip reflow |
| `CaseHero/Meta/Section/Media/Metrics/NextProject` | S/C | per schema | Case-study building blocks (§6.4) |
| `CommandPalette` | C | – | §7.8; lazy; focus trap |
| `ContactForm` | C | – | Validated client + server; honeypot; live status |
| `LabShell` | C | `experiment` | Lazy loads experiments with `ErrorBoundary` + Suspense skeleton |
| `DecisionBoundary` | C | – | L1; canvas; keyboard operable |
| `SignalTuner` | C | – | L2; sliders (`<input type="range">`) with labels |
| `ErrorBoundary` | C | `fallback` | Required wrapper for heavy widgets (M15) |
| `Toast` | C | – | `role="status"`, auto-dismiss ≥ 5 s, pausable |
| `Skeleton` | S | `aspect`, `lines` | Layout-matching placeholders |

---

## 9. Performance & Stability

### 9.1 Budgets (enforced in CI)

| Item | Budget |
|---|---|
| LCP (mobile, simulated Slow 4G / 4× CPU) | ≤ 2.5 s |
| CLS | ≤ 0.05 |
| INP | ≤ 200 ms |
| TBT (lab) | ≤ 200 ms |
| Initial JS per route (gzipped, excl. lazy chunks) | ≤ 170 KB |
| Lazy chunks | SignalField ≤ 40 KB · CommandPalette ≤ 25 KB · each Lab experiment ≤ 60 KB |
| Initial HTML+CSS | ≤ 60 KB gzipped |
| Hero image / LCP asset | ≤ 120 KB (AVIF/WebP) |
| Each preview/cover image | ≤ 180 KB; videos ≤ 1.5 MB |
| Long tasks > 50 ms during scroll/interaction | 0 on the home page in a throttled trace |
| Frame rate (Tier A/B, 4× CPU throttle) | ≥ 55 fps average, no frame > 50 ms during transitions |

### 9.2 Loading strategy

1. **Critical path:** HTML + CSS + fonts + hero text. Everything else defers.
2. **Dynamic imports** (`next/dynamic`, `ssr: false` only for pure-browser widgets): SignalField, CommandPalette, Lab experiments, Cursor, ScrollThread.
3. **Idle scheduling:** start non-critical motion setup in `requestIdleCallback` (with `setTimeout` fallback for Safari).
4. **Prefetch:** route prefetch on link hover/focus/viewport; preload next-project cover when its link is near viewport.
5. **Fonts:** `next/font`, subset Latin, `display: swap`, `adjustFontFallback` to minimize shift; limit to ≤ 4 font files.
6. **Images:** `next/image` with correct `sizes`; `priority` only on the LCP image; `decoding="async"`; blur placeholders.
7. **Video:** lazy attach `src` on intersection; pause when offscreen; WebM + MP4 fallback.
8. **Third parties:** none besides Vercel analytics/speed insights.

### 9.3 Stability rules

- **No layout shift:** explicit `width/height` or `aspect-ratio` on all media; reserve space for `LocalTime`, fonts, counters, filter results.
- **Memory:** every `useGSAP` context reverted on unmount; ScrollTriggers killed per page; WebGL resources (`deleteTexture/Buffer/Program`, `loseContext()`) disposed; event listeners removed; `ResizeObserver`s disconnected.
- **Single loops:** one GSAP ticker; one `ResizeObserver` per concern; no stray `setInterval`/RAF loops.
- **Pointer work:** pointer handlers do nothing but write target values; rendering happens in the ticker.
- **Error isolation:** `ErrorBoundary` around WebGL, Lab, palette, cursor; failures degrade to static UI and never break navigation.
- **Resilience:** if GSAP/Lenis fail to initialize, the `motion-failed` class makes content visible (§4.2).
- **Mobile Safari:** use `dvh/svh`; avoid `position: fixed` + transform bugs; test rubber-band overscroll and address-bar resize; avoid `backdrop-filter` on large areas.
- **Background tabs:** pause all RAF-driven work on `visibilitychange`.
- **Scroll restoration:** correct on back/forward; no jump on route transition.
- **Hydration:** no hydration mismatches (`suppressHydrationWarning` is a smell — fix the cause). Time-dependent UI renders after mount.

### 9.4 Measurement protocol

1. Chrome DevTools Performance with **4× CPU throttle** and Slow 4G: record load, a full home scroll, a route transition, and the preloader. Save screenshots/summary to `docs/QA_REPORT.md`.
2. Lighthouse CI on `/`, `/work`, one case study, `/about`, `/lab`, `/contact` (mobile preset).
3. Run on at least one **real mid-range Android phone** and one **iPhone**; if unavailable, log "NOT VERIFIED on real device" explicitly.
4. `web-vitals` library logs LCP/INP/CLS in development; Speed Insights in production.

---

## 10. Accessibility (WCAG 2.2 AA)

**Structure & semantics**
- Landmarks: `<header>`, `<nav aria-label="Primary">`, `<main id="main">`, `<footer>`.
- Exactly one `<h1>` per page; no skipped levels; decorative/duplicate text is `aria-hidden` (R4).
- Lists are `<ul>/<li>`; project rows are a single link with a descriptive accessible name ("Case study: {title}, {year}").
- All images have meaningful `alt` (or `alt=""` if truly decorative). Canvas/SVG decoration is `aria-hidden`.

**Keyboard & focus**
- Everything operable by keyboard; visible `:focus-visible` ring; logical order; no keyboard traps except intentional modal traps with `Esc`.
- Skip link works with Lenis.
- On route change: focus the new `<h1>` and announce (§7.4).
- Palette/menu: focus trap, return focus to trigger.

**Motion & sensory**
- Honor `prefers-reduced-motion` live (Tier C).
- No flashing > 3 times/second; no motion that cannot be paused/stopped when it lasts > 5 s (marquee and Signal Field must be pausable via the "Toggle reduced effects" action and in a footer control).
- Don't rely on color alone; accent text over dark backgrounds must meet contrast.
- Zoom to 200%/400% works without loss of content; **pinch-zoom is never blocked (R3)**; text reflows at 320 px width.
- Touch targets ≥ 44×44 px (WCAG 2.2 target size: minimum 24×24 — use 44 for primary controls).

**Forms**
- Visible labels, `autocomplete` tokens, error messages linked with `aria-describedby`, status via `aria-live`.

**Verification:** axe (zero serious/critical), manual keyboard pass, VoiceOver (macOS/iOS) or NVDA smoke test, 200% zoom pass, forced-colors sanity check. Log results.

---

## 11. SEO, Metadata & Sharing

### 11.1 Metadata (fixes S4–S8, R10)

```ts
// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { siteConfig } from '@/content/site.config';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,            // NO maximumScale, NO userScalable  (R3)
  themeColor: '#030303',
  colorScheme: 'dark',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: siteConfig.name,
    locale: 'en_US',
    url: '/',
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.description,
  },
  twitter: { card: 'summary_large_image' /* , site: '@handle' if exists */ },
  robots: { index: true, follow: true },
  // No `keywords`, no `notranslate`, no unused mobile-web-app tags
};
```

### 11.2 Social images (fixes S2, R9)

- `opengraph-image.tsx` (via `next/og` `ImageResponse`) per route: 1200×630, brand grid + name + page/project title + role; generated from content, hosted on the same origin.
- Case studies use the project cover inside the template.
- Also provide `twitter-image` if it differs. Verify with LinkedIn, WhatsApp, X, and Slack previews.

### 11.3 Structured data

Inject JSON-LD server-side (not via client JS):

```ts
export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: siteConfig.name,
  alternateName: siteConfig.nameVariants,
  jobTitle: siteConfig.role,
  url: siteConfig.url,
  sameAs: siteConfig.socials.map((s) => s.href),
  knowsAbout: ['Full-stack web development', 'Machine learning', 'React', 'Next.js', 'Laravel', 'FastAPI'], // align with real skills
};
// Also: WebSite (name, url); CreativeWork per case study (name, dateCreated, creator, url, keywords)
```

### 11.4 Crawl & discovery

- `sitemap.ts` (all routes + case studies, `lastModified` from content), `robots.ts` (allow all, reference sitemap), icons (favicon.ico, 32/180/192/512 PNG, SVG icon), optional `manifest.ts` only if a real PWA story exists.
- Heading outline reflects topics (R4). Internal links use descriptive text.
- Canonical URL = custom domain once available; old `vercel.app` host 308-redirects (S9).

---

## 12. Contact, Privacy & Security

### 12.1 Contact pipeline

1. **Email never in static HTML (R8).** The visible "Copy email" button fetches the address from a tiny server endpoint or reveals it from an obfuscated, split value after interaction; `/contact` form is the no-JS fallback.
2. Submit → server validates with zod (length limits, email format) → honeypot field check → rate limit by IP hash (e.g., Upstash/Vercel KV; in-memory fallback in dev) → send via email provider → return typed result.
3. Optional CAPTCHA alternative (Cloudflare Turnstile) `[VERIFY]` — privacy-friendly, invisible.
4. Never log message bodies; never store PII beyond delivery. Include a short privacy note under the form.

### 12.2 Security headers (`next.config.ts`)

- `Content-Security-Policy` (start in **Report-Only**, then enforce): `default-src 'self'`; allow Vercel analytics host; `img-src 'self' data: blob:`; `frame-ancestors 'none'`.
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable camera/mic/geolocation), `Strict-Transport-Security` (Vercel provides HTTPS).
- External links: `rel="noopener noreferrer"`.

### 12.3 Analytics & privacy

- Cookieless analytics only; track events: `contact_submit`, `email_copy`, `cv_download`, `project_open`, `palette_open`. No fingerprinting.
- Respect Do-Not-Track where feasible. No third-party scripts.

---

## 13. QA, Testing & CI

### 13.1 Test matrix

| Dimension | Coverage |
|---|---|
| Browsers | Chrome, Safari (macOS + iOS), Firefox, Edge; Android Chrome |
| Viewports | 360×740, 390×844, 768×1024, 1280×800, 1440×900, 1920×1080, 2560×1440 |
| Preferences | reduced motion on/off, dark system theme, 200% zoom, Save-Data |
| Network/CPU | Fast 4G, Slow 4G, 4× CPU throttle |
| JS | enabled / **disabled** |

### 13.2 Automated tests

**Playwright (e2e)**
- Navigation: every link resolves; transitions complete; browser back/forward restore state and scroll.
- **No-JS:** page contains name, role, project titles, nav links (S1).
- Viewport meta has no `maximum-scale`/`user-scalable` (R3).
- Heading outline: one `<h1>`, no skipped levels, no decorative headings (R4).
- Each project appears exactly once in the DOM list (R11).
- `curl`-like check: static HTML contains no `@` email string (R8).
- Reduced-motion project: no transform-based wipe; content visible immediately.
- Console: zero errors/warnings on all routes.
- Filter: `?type=` syncs, `aria-pressed` toggles.
- Palette: open/close/navigate by keyboard; focus returns.
- Contact: validation errors, honeypot rejection, success state (mock provider).
- CLS guard: measure `layout-shift` entries ≤ 0.05 across a scripted scroll.

**Unit (Vitest):** tier detection, schema validation, time-offset utility, filter logic, decision-boundary classifier correctness.

**Accessibility:** axe on all routes via Playwright.

### 13.3 Build-time content checks (`pnpm check:*`, run in CI and `prebuild`)

- `check:content` — fails on: `TODO(owner)`, `{{OWNER_`, lorem ipsum, design-layer names (`/\b(Oval|Combined Shape|Rectangle \d*|Group \d+|Layer \d+|Frame \d+|Vector( \d+)?|Ellipse( \d+)?)\b/i`), empty `alt`, missing credential URLs.
- `check:copy` — fails on banned phrases (§17.2), on hard-coded role strings outside `site.config.ts`, and on weak qualifiers ("enthusiast", "aspiring", "passionate about").
- `check:freshness` — warns if the newest project/experience is > 12 months old or `availability.updated` is > 6 months old.
- `check:assets` — fails on images > budget, missing dimensions, oversized video.

### 13.4 Lighthouse CI (`lighthouserc.json`, abbreviated)

```json
{
  "ci": {
    "collect": { "numberOfRuns": 3, "settings": { "preset": "desktop", "formFactor": "mobile", "screenEmulation": { "mobile": true } } },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.95 }],
        "categories:seo": ["error", { "minScore": 1 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.05 }],
        "total-blocking-time": ["error", { "maxNumericValue": 200 }]
      }
    }
  }
}
```
(Adjust `collect.settings` to the current mobile preset syntax `[VERIFY]`.)

### 13.5 CI pipeline (`.github/workflows/ci.yml`)

`install → lint → typecheck → unit → check:* → build → playwright (against preview) → lighthouse-ci → upload reports`. Merging to `main` requires all green.

### 13.6 Manual QA checklist

- [ ] Scroll the entire home page slowly and fast; no jitter, no stuck pinned areas.
- [ ] Rapidly click between pages 20×; no stuck overlay, no duplicate transitions.
- [ ] Resize the window during animations; no broken layout.
- [ ] Switch tabs during preloader/transition; state recovers.
- [ ] Throttle CPU 4×; Tier B engages when FPS drops.
- [ ] Enable reduced motion; entire site remains complete and usable.
- [ ] Keyboard-only walk-through of every page and the palette.
- [ ] Disable JS; content and navigation remain.
- [ ] Share links in WhatsApp/LinkedIn/X; previews correct.
- [ ] Real-device test (Android + iOS) logged or marked NOT VERIFIED.

---

## 14. Delivery Plan (Phases)

Each phase ends with: gates run → evidence in `docs/QA_REPORT.md` → commit/tag.

### Phase 0 — Setup & planning
**Deliverables:** repo, tooling (TS strict, ESLint, Prettier, Husky), CI skeleton, `docs/PLAN.md`, `docs/OWNER_TODO.md` (from §16), `site.config.ts`, zod schemas, placeholder content.
**Accept:** `pnpm build` passes with placeholders flagged; CI runs.

### Phase 1 — Foundation (works without JS)
**Deliverables:** tokens, fonts, layout shell, all pages as static, accessible, SEO-complete HTML (§11), OG images, sitemap/robots/icons, heading/landmark structure, contact form (no animation).
**Accept:** no-JS tests pass; Lighthouse SEO = 100, Accessibility ≥ 95; R3, R4, R7–R11, S1–S8 verified.

### Phase 2 — Motion engine
**Deliverables:** `MotionProvider` + tiers + FPS probe, Lenis/GSAP integration, `Reveal`, header hide/show, menu overlay, `TransitionProvider` (Signal Wipe), preloader (S1), reduced-motion paths.
**Accept:** transitions robust (rapid-click, back/forward, failsafe), focus management works, no leaks (heap stable across 30 navigations), tiers verified.

### Phase 3 — Signature interactions
**Deliverables:** Signal Field (S2), Scroll Thread (S3), project list + hover preview + filter (Flip), cursor, magnetic/text-roll, marquee, Time Bridge (S7), command palette (S5).
**Accept:** performance budgets hold with all effects on; Tier B/C fallbacks complete.

### Phase 4 — Content & Lab
**Deliverables:** real case studies (owner data), About, certifications, Lab L1 + L2 (L3 only if opted in), metrics/proof sections (if real).
**Accept:** schemas validate; every project has problem/role/solution/outcome; R1, R2, R5, R6, S10 verified.

### Phase 5 — Hardening
**Deliverables:** full QA matrix, a11y audit, real-device tests, bundle/perf tuning, error-boundary drills (force-fail WebGL), security headers enforced.
**Accept:** every gate in §15 green or explicitly `BLOCKED(owner)`.

### Phase 6 — Launch & after
**Deliverables:** custom domain, 308 redirect from old host, canonical updated, analytics on, search console + sitemap submission, post-launch monitoring (Speed Insights).
**Stretch (only after owner approval):** Indonesian locale (`next-intl`, hreflang), optional light theme (tokens already structured), L3 "Ask the Portfolio", blog/notes.

---

## 15. Master Definition of Done

**Content & truth**
- [ ] No placeholders, lorem, or design-layer text remain (R1, M10).
- [ ] Every claim/metric/certification is owner-provided and verifiable (M1, M11, S10).
- [ ] Role string consistent everywhere; no weak qualifiers (S3).
- [ ] Year/updated markers dynamic and current (R2).

**Originality**
- [ ] §2.4 checklist fully ticked; S1–S7 signature elements present.

**Motion & interaction**
- [ ] Catalog A01–A21 implemented or consciously deferred (logged).
- [ ] Every animation has Tier B/C fallbacks (M6).
- [ ] Page transitions robust: rapid-click, back/forward, failsafe, focus management.

**Stability & performance**
- [ ] All budgets in §9.1 met; evidence attached.
- [ ] No console errors/warnings; no hydration mismatches.
- [ ] Heap/DOM stable across repeated navigation (no leaks).
- [ ] WebGL failure drill passes (static fallback, no layout shift).

**Accessibility**
- [ ] axe clean (no serious/critical); keyboard, screen-reader, zoom, reduced-motion passes (§10).
- [ ] Pinch-zoom works (R3).

**SEO & sharing**
- [ ] Full metadata, per-route OG images, JSON-LD, sitemap, robots, icons (S2, S4–S8, R9, R10).
- [ ] Server HTML contains all content (S1).

**Security & privacy**
- [ ] Email absent from static HTML (R8); form protected; headers enforced; no secrets on client.

**Process**
- [ ] `docs/QA_REPORT.md` includes evidence for each Defect Register ID (R1–R11, S1–S11).
- [ ] `docs/DECISIONS.md` lists deviations and dependencies with justification.
- [ ] CI green on `main`.

---

## 16. Owner Content Intake

The agent must create `docs/OWNER_TODO.md` from this list and request the items. Until supplied, use placeholders.

| # | Item | Notes |
|---|---|---|
| 1 | Final display name, name variants, canonical role string | Replace `[DRAFT]` values |
| 2 | Custom domain (or confirm staying on `vercel.app`) | Needed for canonical/OG |
| 3 | Timezone (IANA) and availability status + date | For Time Bridge and availability pill |
| 4 | Short bio (≤ 120 words) + 1-sentence positioning | First person |
| 5 | Portrait photo (or confirm monogram) | Min 1600 px, good light |
| 6 | **4–6 projects** with: title, year, client, owner's role, problem, solution, outcome (with real metrics/source), stack, live/repo links, 3–6 images/video with alt text | Quality over quantity |
| 7 | Certifications: name, issuer, date, **verification URL/ID** | Required (S10) |
| 8 | Education & experience timeline, publication details (title, venue/date, link) | Include the published research if applicable |
| 9 | Testimonials (with name, role, permission) | Optional; omit section if none |
| 10 | Social links (GitHub, LinkedIn, X, others) | Correct labels |
| 11 | Contact email, preferred response time, spam provider choice | Server-only |
| 12 | Resume PDF | `/resume.pdf` |
| 13 | Engagement models / "starting at" signals | Owner decision |
| 14 | Greeting words for the boot sequence — confirm spelling and selection | §7.5 |
| 15 | Analytics preference (Vercel / other cookieless) | |
| 16 | Opt-in/out: L3 "Ask the Portfolio", Indonesian locale, light theme | Stretch items |

---

## 17. Appendix

### 17.1 Kickoff prompt (paste to the agent after loading this spec)

```text
You are the implementation agent for the portfolio described in AGENTS.md.
1) Read the entire spec. 2) Create docs/PLAN.md with milestones, risks, and open questions.
3) Create docs/OWNER_TODO.md from §16 and list every missing input.
4) Start Phase 0, then proceed phase by phase (§14), running all gates after each phase and
   recording evidence in docs/QA_REPORT.md. Never invent content (M1). Never copy the reference (M2).
5) When blocked by owner input, continue with flagged placeholders and report.
Begin now. Reply first with your PLAN.md summary and the top 5 risks you see.
```

### 17.2 Banned patterns (enforced by `check:copy`)

**Phrases:** "no nonsense", "cutting edge", "cutting-edge", "next level", "kick-ass", "passionate about", "enthusiast", "aspiring", "rockstar", "ninja", "guru", "synergy", "world-class", "state-of-the-art", "revolutionize", "disrupt", "unleash", "leverage" (as filler), "seamless" (as filler), "take your business to the next level", "I love turning coffee into code".

**Design/UX anti-patterns:** skill percentage bars; stock photography; carousels that auto-advance without pause control; modal popups on load; scroll-hijacking without escape; cursor that hides the native pointer globally; infinite spinners; fake progress counters; autoplay audio; parallax on text paragraphs; permanent `will-change`.

**Code anti-patterns:** `any`; unscoped `document.querySelector` animations; tweens created outside `gsap.context`; `setState` per frame; layout-property animation; unthrottled scroll/resize handlers; `useEffect` without cleanup for observers/listeners; client-only rendering of primary content; `suppressHydrationWarning` to hide real mismatches; `localStorage` read during SSR.

### 17.3 Glossary

| Term | Meaning |
|---|---|
| Tier A/B/C | Motion capability levels (full / lite / calm) |
| Signal | The single accent color/motif that "travels" through the UI |
| Scroll Thread | SVG line that draws as you scroll, linking home sections |
| Signal Wipe | The custom page transition |
| Time Bridge | Footer widget comparing owner's and visitor's local time |
| Gate | A required automated/manual check that must pass before a phase is complete |
| Defect Register | §3 list of findings that must be closed with evidence |

---

*End of specification.*
