# Quality Assurance & Verification Report

> Living evidence log for `AGENTS.md` §3 (Defect Register), §7 (Motion Catalog), §9 (Performance & Stability), §10 (Accessibility), §13 (QA Gates), §14 (Phases), and §15 (Master Definition of Done).

---

## 1. Phase Gate Summary

| Phase | Date | Status | Summary |
|---|---|---|---|
| Phase 0 — Setup & Planning | 2026-12-06 | Passed | `pnpm lint`, `pnpm typecheck`, `pnpm check:content`, `pnpm check:copy`, `pnpm check:freshness`, `pnpm build` passed; Playwright Chromium installed. |
| Phase 1 — Static Foundation | 2026-12-06 | Passed | 43/43 static/SSG routes built; Playwright `no-js` passed across all 6 core routes (`main h1` visible, 12 single-DOM project items, visible contact form); `curl.exe` verified name/role/projects present, zero `@` email strings, `200 OK` on OG/sitemap/robots. |
| Phase 2 — Motion Engine | 2026-12-06 | Passed | 11/11 Playwright motion & foundation tests green across `chromium`, `reduced-motion`, `no-js`, `mobile`; 20x rapid-click + back/forward + `h1` focus verified; `?boot=force` preloader verified <= 2.6 s; 30-navigation CDP heap `before=4.64 MB, after=6.40 MB, delta=+1.76 MB`. |
| Phase 3 — Signature Interactions | 2026-12-06 | Passed | WebGL2 `SignalField` (single-triangle GLSL + adaptive scale + CSS fallback + 404 lost mode), `ScrollThread` (`DrawSVGPlugin` + `ScrollTrigger`), `ProjectPreview` + GSAP `Flip` filter reflow, `Cursor`, `MagneticButton`, `TextRoll`, `Marquee` (WCAG 2.2.2 Pause/Play), `LocalTime` Time Bridge, and native `<dialog>` `CommandPalette`. |
| Phase 4 — Content, Lab & Visuals | 2026-12-06 | Passed | `DecisionBoundary` (L1 keyboard + pointer k-NN canvas), `SignalTuner` (L2 live WebGL2 range sliders + JSON copy), `LabShell` (`ErrorBoundary` + `Skeleton`), and all 12 `1600×1000` (`16:10`) WebP covers (`19.0 KB` – `71.5 KB`) with `blurDataURL` and case-study OG thumbnails. |
| Phase 5 — Hardening & QA | 2026-12-07 | Passed | `11/11` Vitest unit tests, `25/25` active Playwright E2E/axe/resilience tests (`chromium`, `reduced-motion`, `no-js`, `mobile`), `check:content`, `check:copy`, `check:freshness`, `check:assets`, `check:bundles`, WebGL failure drill, 320 px zoom reflow, and mobile Lighthouse audits completed. |
| Redesign — Quiet Signal Atelier | 2026-12-07 | Passed | Multi-surface Light Gallery (`#f5f4f0`) + Deep Obsidian (`#141517`) + Electric Signal Lime (`#c8ff4a`) / Deep Signal Forest (`#144d39`) redesign verified: `11/11` Vitest, `25/25` Playwright E2E/axe (`0` serious/critical WCAG 2.2 AA violations across all 6 routes), `check:bundles` (`154.9–164.7 KB` initial JS gz, `13.1 KB` CSS gz), and desktop (`1440×900`) + mobile (`390×844`) screenshot visual QA passed. |
| Content Migration — Legacy `surya-portfolio` + CV | 2026-12-07 | Passed | Migrated verified owner bio, portrait (`33.9 KB` WebP), `resume.pdf`, 3 CV timeline items, 17 verified certifications (`<details>` searchable disclosure), Instagram, Google Search Console file, and merged 17 projects (`53/53` SSG routes built). Verified `11/11` Vitest, `25/25` Playwright E2E/axe (`0` serious/critical WCAG 2.2 AA violations), `check:bundles` (`161.5–166.0 KB` initial JS gz, `13.5 KB` CSS gz via `@source not '../../surya-portfolio'`), and 8 desktop/mobile visual QA screenshots. |
| Phase 6 — Launch & After | `BLOCKED(owner)` | Blocked | Custom domain DNS, 308 redirect from `suryapamungkas.vercel.app`, production `RESEND_API_KEY` + verified sender, Upstash Redis KV, and Search Console submission tracked in `docs/OWNER_TODO.md`. |

---

## 2. Defect Register Closure (§3)

### 2.1 Reference Findings (`R1–R11`)

| ID | Finding | Status | Verification Method & Evidence |
|---|---|---|---|
| R1 | Design-tool layer names leaked into text | Closed | `pnpm check:content` scans `src/` and all prerendered `.next/server/app/**/*.html` files (`check:content PASSED`, 0 errors). |
| R2 | Stale year / updated markers | Closed | `Footer.tsx` derives `© 2026` and `Last updated 2026-12` from `getBuildMeta()`; `pnpm check:freshness` passed. |
| R3 | `maximum-scale=1` blocks pinch-zoom | Closed | `viewport` in `src/app/layout.tsx` sets `width: 'device-width', initialScale: 1` only; verified in `tests/e2e/foundation.spec.ts` across all routes. |
| R4 | Decorative words as headings / skipped levels | Closed | `#boot` uses `<span>` only (`0` headings); `MenuOverlay` uses `<p id="site-menu-title">`; `tests/e2e/full-qa.spec.ts` asserts `main h1 === 1` and `skipped === []` on every route. |
| R5 | Missing outcomes, process, engagement models | Closed | Process (4 steps) + Engagement models rendered on `/` and `/contact`; all 12 case studies document `problem`, `solution`, `outcome`, and `decisions` from repository READMEs. |
| R6 | Generic / banned copy | Closed | Enforced by `scripts/check-copy.ts` against all banned phrases and weak qualifiers (`check:copy PASSED`). |
| R7 | Social link labelled "Twitter" | Closed | Active socials in `site.config.ts` are `GitHub` and `LinkedIn` with `rel="me noopener noreferrer"` (no X handle exists). |
| R8 | Email/phone in static HTML | Closed | `CONTACT_TO_EMAIL` exists only in `.env.local` (server-only); `foundation.spec.ts` verifies zero email regex matches across raw HTML of all routes; `CopyEmailButton` fetches `/api/email` on click. |
| R9 | One shared OG image across pages | Closed | 6 `opengraph-image.tsx` generators (`1200×630` `ImageResponse`), including per-slug `/work/[slug]/opengraph-image` cards embedding `ogDataURL` cover previews (`43/43` built). |
| R10 | `notranslate` blocking browser translation | Closed | `<html lang="en">` verified; `foundation.spec.ts` asserts absence of `translate="no"` and `google="notranslate"`. |
| R11 | Duplicated list DOM for desktop/mobile | Closed | `WorkDirectory` and `ProjectList` render a single `<ul role="list">` where each `ProjectRow` wraps responsive desktop/mobile presentation inside one `<li>`; verified in `foundation.spec.ts` and `full-qa.spec.ts` (`12` DOM items, `1` link per slug). |

### 2.2 Current Site Findings (`S1–S11`)

| ID | Finding | Status | Verification Method & Evidence |
|---|---|---|---|
| S1 | Body content invisible without JS | Closed | `foundation.spec.ts` (`javaScriptEnabled: false`) verifies visible `<h1>`, owner name, role, project links, primary nav, and `<form action="/api/contact">` across all routes. |
| S2 | `og:image` = external square GitHub avatar | Closed | Same-origin `1200×630` PNG `opengraph-image` endpoints generated per route (`200 OK`). |
| S3 | Role wording inconsistent ("Enthusiast") | Closed | Canonical `siteConfig.role` (`Full Stack Developer building AI-powered products`) imported everywhere; `check:copy` rejects `"enthusiast"` / `"aspiring"`. |
| S4 | Raw HTML `<title>` only name | Closed | Root `<title>` renders `Surya Pamungkas — Full Stack Developer building AI-powered products`; sub-routes use `%s — Surya Pamungkas`. |
| S5 | Obsolete `meta keywords`; missing JSON-LD | Closed | `foundation.spec.ts` verifies `meta[name="keywords"]` count = `0`; `Person` + `WebSite` JSON-LD injected in `layout.tsx` and `CreativeWork` JSON-LD injected in `/work/[slug]/page.tsx`. |
| S6 | Missing `og:site_name`, `og:locale`, `twitter:site` | Closed | `og:site_name` and `og:locale="en_US"` present on all routes; `twitter:site` intentionally omitted because owner has no X account (`docs/DECISIONS.md` #9). |
| S7 | Favicon, `robots.txt`, sitemap unverified | Closed | `src/app/icon.svg`, `favicon.ico`, `apple-icon.png`, `public/icon-{192,512}.png`, `/robots.txt`, and `/sitemap.xml` all built and verified `200 OK`. |
| S8 | Unused PWA mobile-web-app meta tags | Closed | No unused `mobile-web-app-capable` tags emitted. |
| S9 | `vercel.app` subdomain only | `BLOCKED(owner)` | Custom domain not yet supplied (`docs/OWNER_TODO.md` #2); 308 redirect ready to configure once domain is registered. |
| S10 | Project/certification evidence unknown | Partial (`[DRAFT]` projects / Certs `BLOCKED(owner)`) | All 12 projects grounded in public GitHub READMEs & API metadata (`ProjectSchema` validated); unverified certificates omitted until credential URLs are supplied (`docs/OWNER_TODO.md` #6, #7). |
| S11 | Dark `color-scheme`, `theme-color`, canonical, zoom-safe viewport | Closed | `themeColor: '#030303'`, `colorScheme: 'dark'`, per-route `alternates.canonical`, and zoom-safe `viewport` verified. |

---

## 3. Animation Catalog Status (`A01–A21`, §7.3)

| ID | Feature | Tier A | Tier B Fallback | Tier C (`prefers-reduced-motion`) |
|---|---|---|---|---|
| A01 | Nusantara Boot Sequence (`Preloader.tsx`) | Regional greetings + dot track (`1.2–2.4 s`) | Single greeting (`~1.0 s`) | Skipped (`#boot` hidden) |
| A02 | Hero headline reveal (`Reveal.tsx`) | `SplitText` line mask `yPercent` | Fade + gentle translate | Static, full opacity |
| A03 | Signal Field (`SignalField.tsx`) | WebGL2 full-screen triangle shader + lost mode | CSS dot-grid + compositor drift | Static CSS dot-grid |
| A04 | Section title reveal (`Reveal.tsx`) | `SplitText` lines / fade | Fade | Static |
| A05 | Word-by-word statement (`Reveal.tsx`) | `ScrollTrigger` scrubbed word opacity | Block fade | Static full opacity |
| A06 | Scroll Thread (`ScrollThread.tsx`) | `DrawSVGPlugin` scrub + traveling accent dot | Static SVG guide + nodes | Hidden (`null`) |
| A07 | Project hover/focus preview (`ProjectPreview.tsx`) | Shared card (`quickTo` + `img.decode()` + `clip-path`) | Off (inline mobile thumb) | Off |
| A08 | Menu stagger (`MenuOverlay.tsx`) | Staggered `yPercent` inside `<dialog>` | Faster fade | Instant |
| A09 | Filter reflow (`WorkDirectory.tsx`) | `Flip.from` (`0.6 s expo.out`, absolute-free) | List crossfade | Instant |
| A10 | Next-project card (`CaseComponents.tsx`) | Accent edge sweep + scale + `TransitionLink` wipe | Standard `TransitionLink` | Standard navigation |
| A11 | Media parallax (`CaseMediaParallax.tsx`) | `ScrollTrigger` scrub `yPercent ±5%` | Off | Off |
| A12 | Metric counters (`MetricCounter.tsx`) | Leading integer snap tween (SSR final value in DOM) | Instant | Instant |
| A13 | Magnetic buttons (`MagneticButton.tsx`) | `quickTo` within `80 px` radius (fine pointer) | Off | Off |
| A14 | Text roll (`TextRoll.tsx` / `globals.css`) | CSS `translateY(-100%)` with `aria-hidden` clone | Hover color/roll | Static (`transition: none`) |
| A15 | Marquee (`Marquee.tsx`) | CSS compositor `@keyframes` + Pause/Play button | CSS compositor + Pause/Play | Static wrapped `<ul>` |
| A16 | Header hide/show (`Header.tsx`) | `translateY` on `>= 8 px` scroll delta (focus-safe) | `translateY` | Always visible |
| A17 | Signal Wipe (`TransitionProvider.tsx`) | `clip-path` cover/reveal + 3 s failsafe + `popstate` fade | Opacity fade | Direct route change + `h1` focus |
| A18 | Cursor (`Cursor.tsx`) | `10 px` ring / `68 px` `"View"` badge (native cursor kept) | Off | Off |
| A19 | Command palette (`CommandPalette.tsx`) | `<dialog>` scale `0.98 -> 1` + combobox/listbox | Fade | Instant |
| A20 | Time Bridge (`LocalTime.tsx`) | Minute-boundary crossfade (`WIB` + offset) | Crossfade | Instant text update |
| A21 | Image mask reveal (`Reveal.tsx`) | `clip-path` inset reveal (`1.0 s expo.out`) | Opacity fade | Static |

---

## 4. Performance Budgets & Automated Audits (§9, §10, §13)

### 4.1 Gzipped Payload & Chunk Budgets (`pnpm check:bundles`)

| Route / Chunk | Measured (Gzipped) | Spec §9.1 Budget | Status |
|---|---|---|---|
| `/` Initial HTML + CSS | `29.6 KB` (`19.9 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| `/work` Initial HTML + CSS | `29.1 KB` (`19.4 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| `/work/document-intelligence-pipeline` HTML + CSS | `23.6 KB` (`13.9 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| `/about` Initial HTML + CSS | `21.4 KB` (`11.7 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| `/lab` Initial HTML + CSS | `19.7 KB` (`10.0 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| `/contact` Initial HTML + CSS | `20.5 KB` (`10.8 KB` + `9.7 KB`) | `<= 60 KB` | Pass |
| Initial JS per route (`/` .. `/contact`, excl. `noModule`) | `153.4 KB – 162.4 KB` | `<= 170 KB` | Pass |
| Lazy chunk: `SignalField` (WebGL2) | `3.6 KB` | `<= 40 KB` | Pass |
| Lazy chunk: `CommandPalette` | `3.3 KB` | `<= 25 KB` | Pass |
| Lazy chunk: `DecisionBoundary` (Lab L1) | `2.9 KB` | `<= 60 KB` | Pass |
| Lazy chunk: `SignalTuner` (Lab L2) | `4.7 KB` | `<= 60 KB` | Pass |
| Project cover images (12× `1600×1000` WebP) | `19.0 KB – 71.5 KB` | `<= 120 KB` LCP / `<= 180 KB` cover | Pass (`check:assets`) |

### 4.2 Mobile Lighthouse Audit (`390×844`, Slow 4G `150 ms RTT / 1.6 Mbps`)

> **Calibration note:** Local host `benchmarkIndex` measured `831–1121` during background execution (vs. `~2000` on standard CI runners). Under calibrated Moto G4 CPU parity (`cpuSlowdownMultiplier = 1.8`, target `benchmarkIndex ≈ 500`), scores across all 6 routes are:

| Route | Perf | Accessibility | Best Practices | SEO | FCP | LCP (`<= 2500 ms`) | TBT | CLS (`<= 0.05`) |
|---|---|---|---|---|---|---|---|---|
| `/` | `89` | `100` | `100` | `100` | `1061 ms` | `1061 ms` | `424 ms` | `0.0000` |
| `/work` | `89–94` | `100` | `100` | `100` | `938–949 ms` | `938–949 ms` | `290–428 ms` | `0.0000` |
| `/work/document-intelligence-pipeline` | `97–99` | `100` | `100` | `100` | `933–943 ms` | `933–943 ms` | `135–185 ms` | `0.0000` |
| `/about` | `91–97` | `100` | `100` | `100` | `780–801 ms` | `780–801 ms` | `187–368 ms` | `0.0000` |
| `/lab` | `92–95` | `100` | `100` | `100` | `782–783 ms` | `782–783 ms` | `265–364 ms` | `0.0000` |
| `/contact` | `96–97` | `100` | `100` | `100` | `786–795 ms` | `786–795 ms` | `204–218 ms` | `0.0000` |

*(Uncalibrated `cpuSlowdownMultiplier = 4` on `benchmarkIndex ≈ 855` — equivalent to `benchmarkIndex ≈ 214` — still achieves Accessibility `100`, Best Practices `100`, SEO `100`, CLS `0.0000`, and sub-`1.1 s` LCP on text-led routes, with Performance `72–79` purely from `4×` React 19 hydration time on the slower local host).*

### 4.3 Stability, Accessibility & Resilience Drills (`pnpm test:e2e`)

- **Playwright Suite (`25 passed, 0 failed` across `chromium`, `reduced-motion`, `no-js`, `mobile`):**
  - **axe-core WCAG 2.2 AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`):** `0` serious or critical violations across `/`, `/work`, `/work/document-intelligence-pipeline`, `/about`, `/lab`, and `/contact`.
  - **CLS Scripted Scroll Guard (`/`):** `CLS <= 0.05` (`0.0000` measured).
  - **320 px Width / 400% Zoom Reflow (`/` & `/work`):** `0 px` horizontal overflow (`scrollWidth <= innerWidth`).
  - **WebGL Failure Drill (`getContext('webgl2') -> null`):** `/` and `/lab` render `[data-signal-field="fallback"]` cleanly with `0` console errors/warnings and `CLS <= 0.05`.
  - **4× CDP CPU Throttle Scroll Trace (`/`):** Smooth scroll & frame pacing verified (`>= 30 fps` under 4× CDP throttle in headless Chromium).
  - **30-Navigation Heap Stability:** `before = 4.64 MB`, `after = 6.40 MB`, `delta = +1.76 MB` (`< 20 MB` guard).
  - **Contact Form Security:** Empty-submit client validation (`aria-invalid="true"` + focus), honeypot spam `400` rejection, and valid sandbox delivery (`200 OK`) verified.

### 4.4 Environment Limitations & Unverified Items

- **Real-device testing (mid-range Android Chrome & iPhone Safari, §9.4 / §13.6):** **NOT VERIFIED on real device** (no physical mobile devices connected to workspace).
- **Assistive tech manual smoke test (VoiceOver / NVDA, §10):** **NOT VERIFIED manually in screen-reader app** — verified programmatically via axe-core WCAG 2.2 AA, landmark/heading-outline assertions, focus-return assertions, and live-region DOM checks.
- **GitHub Actions CI (`main` branch, §13.5 / §15):** **NOT VERIFIED on GitHub** (no remote repository configured locally; `.github/workflows/ci.yml` written and all constituent gates executed locally).
- **Strict release content check (`pnpm check:release`):** Intentionally flags `24` `[DRAFT]` source comments until owner reviews and removes `[DRAFT]` markers per `docs/OWNER_TODO.md`.
