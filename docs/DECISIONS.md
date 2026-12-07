# Architectural & Implementation Decisions

> Logs all deviations, dependency justifications (M9), and `[VERIFY]` confirmations required by `AGENTS.md`.

---

## 1. Specification Interpretations & Deviations

1. **Tooling & Environment (`pnpm` installation & spec path):**
   - `corepack enable pnpm` hit Windows permission error (`EPERM` writing to `C:\Program Files\nodejs\pnpm.ps1`); fell back to `npm i -g pnpm@latest` (`pnpm@12.26.0` verified).
   - Preserved `PORTFOLIO_AGENT_SPEC.md` and copied it to `AGENTS.md` alongside Next.js's appended rule notices so both references remain intact.
   - `pnpm` v12 build-script approval updated via `pnpm-workspace.yaml` (`sharp`, `unrs-resolver`, `esbuild`).

2. **Placeholders vs. Clean Omission (`check:content` modes):**
   - Rendered UI never displays `TODO(owner)`, `{{OWNER_`, lorem ipsum, or `[DRAFT]` labels. Missing optional owner fields (availability pill, Proof/testimonials, Certifications, Experience timeline, `/resume.pdf`) cause those sections/controls to be cleanly omitted rather than rendered as empty shells.
   - `scripts/check-content.ts` runs in warning mode for `[DRAFT]` comments in `prebuild` (`pnpm check:content`) so development builds succeed while tracking owner review, and fails in `--strict` mode (`pnpm check:release`).

3. **Layer-name lint pattern refinement (`R1` / §13.3):**
   - Spec §13.3 suggested `/\b(Oval|Combined Shape|Rectangle \d*|Group \d+|Layer \d+|Frame \d+|Vector( \d+)?|Ellipse( \d+)?)\b/i`. Because lowercase words like `"vector"` (dense vector retrieval) and `"group"` are normal engineering terms in the owner's RAG and product repositories, `scripts/check-content.ts` applies a case-sensitive pattern targeting design-tool export strings (`/\b(Oval( \+ Oval)*|Combined Shape|Rectangle \d+|Group \d+|Layer \d+|Frame \d+|Vector \d+|Ellipse \d+)\b/`) across both source code and built `.next/server/app/**/*.html`.

4. **Case study storage (`TS data` vs. `MDX`):**
   - Project data lives in typed TypeScript modules under `src/content/projects/` validated via Zod (`ProjectSchema.parse`) at import and build time. Full MDX compilation (`next-mdx-remote` / `@next/mdx`) was deferred because all 12 case studies follow the structured Problem / Solution / Outcome / Key Decisions schema cleanly without extra runtime or build plugin complexity.

5. **Native `<dialog>` overlays instead of `cmdk`:**
   - Both `MenuOverlay` and `CommandPalette` use native HTML `<dialog>` + `showModal()`, paired with a custom ARIA combobox/listbox inside `CommandPalette`. This uses the browser top layer, native `inert` background, `Esc` dismissal, and focus restoration without adding `cmdk` to the client bundle.

6. **Contact form & email concealment (`R8`, §12.1):**
   - `POST /api/contact` handles both progressive enhancement (`fetch` JSON) and no-JS HTML `<form method="post" action="/api/contact">` submissions (303 redirect to `/contact?sent=1` or `/contact?error=...`).
   - Uses Zod validation, a visually-hidden honeypot, and an in-memory IP-hash sliding window rate limit (5 requests / 10 min) with optional Upstash Redis env vars deferred (`BLOCKED(owner)`).
   - Sends via Resend HTTP REST `fetch` when `RESEND_API_KEY` is configured (no extra SDK dependency). Without a key: local development succeeds without logging message bodies; production returns `503` prompting copy-email fallback.
   - `GET /api/email` returns `{ email }` with `Cache-Control: no-store` and rate limiting, called only upon user click on the copy-email button. Static HTML never contains the email address.
   - Cloudflare Turnstile skipped (logged in `docs/OWNER_TODO.md` #11).

7. **Content-Security-Policy (CSP) & SSG compatibility:**
   - Next.js App Router statically generated pages emit inline hydration/RSC script payloads that break under strict nonce-only CSP without forcing dynamic rendering (`force-dynamic`), which would violate S1/SSG. Shipped an enforced CSP allowing `'self' 'unsafe-inline'` for `script-src` and `style-src`, plus Vercel analytics hosts (`https://va.vercel-scripts.com`, `https://vitals.vercel-insights.com`), `img-src 'self' data: blob:`, and `frame-ancestors 'none'`.

8. **Preloader boot flash prevention & `suppressHydrationWarning`:**
   - Inline `<head>` script adds `html.js` plus `html.boot` only when reduced motion is off, `sessionStorage['sp-booted']` is unset, `localStorage['sp-reduced'] !== '1'`, and not under WebDriver (unless `?boot=force`). Because `<head>` mutates `<html>` className before hydration, `suppressHydrationWarning` is used strictly on `<html>` only (never on content nodes).
   - SSR renders `<div id="boot" aria-hidden="true" inert />` hidden via CSS unless `html.boot:not(.motion-failed)`. Failsafe timers clear `boot` at 2.4 s max and apply `motion-failed` at 4 s.

9. **Social links & metadata (`R7`, `S6`):**
   - Active socials: GitHub and LinkedIn from the owner's published profiles. X handle omitted (none exists; `twitter:site` omitted accordingly). Instagram excluded pending owner confirmation.
   - No web app `manifest.ts` shipped because there is no offline PWA story for the portfolio itself; unused mobile-web-app meta tags removed (`S8`).

10. **No-JS Static HTML Visibility vs. `loading.tsx` / `useSearchParams()` (`M12`, `S1`):**
    - In Next.js 16 App Router, placing `loading.tsx` around statically generated pages or calling `useSearchParams()` inside `<Suspense>` emits a streaming `<template id="B:0">` skeleton inside `<main>` and places the real page markup inside `<div hidden id="S:0">`, relying on inline JS `$RC("B:0","S:0")` to reveal it. With JavaScript disabled (`M12`), `<main>` would remain stuck on the loading skeleton.
    - Removed route-group `loading.tsx` (all pages are static SSG with zero request-time server fetches, while `Skeleton.tsx` remains used for client-lazy widgets) and replaced `useSearchParams()` in `WorkDirectory` and `ContactForm` with `useUrlSearchString()` (`useSyncExternalStore` over `window.location.search`). Every page now renders complete, visible `<main>` HTML directly in initial SSR output even with JavaScript disabled.

11. **Project Cover Visuals (`16:10` WebP, `blurDataURL`, and `ogDataURL`):**
    - Generated 11 of 12 minimal abstract geometric "Quiet Signal" cover artworks (`#030303` charcoal canvas, fine `#ece9e2` dot grid and wireframes, single `#c8ff4a` chartreuse accent, zero text/UI) via the `image-generator` subagent, and rendered the 12th (`end-to-end-mlops-wine-quality`) deterministically from an identical Quiet Signal SVG composition after the image model returned `RESOURCE_EXHAUSTED (429)`.
    - `scripts/optimize-images.mjs` crops and encodes all 12 covers to `1600×1000` (`16:10`) WebP under `72 KB` (satisfying both the `<= 120 KB` LCP asset budget and `<= 180 KB` cover budget in §9.1), writes lightweight `20×13` base64 `blurDataURL` entries to `src/content/media.generated.json`, and isolates `320×200` `ogDataURL` JPEG thumbnails inside server-only `src/content/og-thumbs.generated.json` so client bundles never include OG image data.
    - Lab L3 ("Ask the Portfolio" LLM endpoint) remains feature-flagged OFF per spec §6.6 until owner opt-in (`docs/OWNER_TODO.md` #16).

12. **Critical-Path JS Code Splitting & Compositor Marquee (§9.1, §9.2):**
    - `src/lib/motion/gsap.ts` loads core `gsap` and plugins (`ScrollTrigger`, `SplitText`, `Flip`) dynamically post-hydration so initial synchronous route JS stays at `153.4–162.4 KB` gzipped across all routes (`<= 170 KB` budget), while `CommandPalette` receives serialized project metadata from `RootLayout` without importing `zod` on the client (`3.3 KB` gz vs. `<= 25 KB` budget).
    - `Marquee.tsx` uses a pure CSS compositor `@keyframes` loop (`transform: translate3d(-50%, 0, 0)`) inside `@media (prefers-reduced-motion: no-preference)` with hover, `:focus-within`, `visibilitychange`, and keyboard Pause/Play controls so continuous ticker motion costs zero main-thread JS frames.
    - `SignalField.tsx` passes `failIfMajorPerformanceCaveat: !interactiveInTuner` on WebGL2 context creation so browsers lacking hardware GPU acceleration (CPU software rasterizers such as SwiftShader/llvmpipe) immediately render the zero-CLS CSS dot-grid fallback instead of running fragment shaders on the main CPU.

13. **Local Lighthouse CPU Calibration Disclosure (§9.4, §13.4):**
    - Lighthouse's default `cpuSlowdownMultiplier: 4` assumes a desktop host with `benchmarkIndex ≈ 2000` to model a Moto G4 (`benchmarkIndex ≈ 500`). On the local Windows development machine (`benchmarkIndex = 831–1121`), uncalibrated `4×` produces `benchmarkIndex ≈ 215` (~10× slowdown). `lighthouserc.json` retains standard settings for CI (`ubuntu-latest`), while `docs/QA_REPORT.md` logs both uncalibrated `4×` and Moto-G4-calibrated `1.8×` (`900 / 1.8 = 500`, Slow 4G `150 ms RTT / 1.6 Mbps`) results transparently.

14. **"Quiet Signal Atelier" Multi-Surface Editorial Redesign:**
    - Adopted a gallery-inspired light/dark architectural rhythm (Atmospheric `#1b1e1f` WebGL2 Signal Field Hero -> Warm Gallery Alabaster `#f5f4f0` body & work archive -> scroll-flattening curved dome -> Deep Obsidian `#141517` footer & numbered `/contact`) while preserving Surya Pamungkas's original visual identity: Electric Signal Lime (`#c8ff4a` / `#0d1200` ink, `16.8:1` on dark & button fills) paired with Deep Signal Forest (`#144d39`, `8.9:1` on light gallery surfaces via `--c-accent-text`), sculptural `SP` Signal Crest, Geist Sans + selective *Instrument Serif* italic emphasis, kinetic `HeroMarquee` with WCAG 2.2.2 pause control, vertical-filmstrip `ProjectPreview`, GSAP `Flip` List/Grid toggle on `/work`, right-anchored curved `<dialog>` navigation drawer (`100svh`, no `closedby="any"` per MWG `navigation-drawer` guide), `FloatingMenuOrb` with inline `linear()` spring physics, and dark Obsidian `/lab` bento cards.
    - Placed `.liquid-btn`, `.floating-orb-trigger`, `.footer-curve-shell`, and `.footer-curve-dome` inside `@layer components` in `src/app/globals.css` so Tailwind CSS v4 utilities (`fixed`, `top-*`, `right-*`) maintain clean cascade precedence while liquid hover/focus ink flips reliably to high-contrast ink.

15. **Legacy Content Migration (`surya-portfolio` & Official CV -> *Quiet Signal Atelier*):**
    - Migrated verified owner data directly from `surya-portfolio/` and `CV_Nur_Hidayat_Surya_Pamungkas.pdf` without touching or deleting the legacy folder: full name (`Nur Hidayat Surya Pamungkas`), UPN Veteran Jawa Timur Informatics profile (GPA `3.6 / 4.0`), personal quote (`"Using AI as a professional tool, not a replacement."`, keeping `check:copy` strict), 3 CV timeline items (`PT Pegiat Ekspor Nusantara` internship, `DIGDAYA X HACKATHON 2026` National Semi-Finalist, `UPN Veteran Jawa Timur` education), all 17 verified certifications (2 LPPI Credsverse + 15 Dicoding Indonesia rendered with native `<details>` disclosure per MWG `search-hidden-content` & `content-first-noise-reduction`), Instagram (`@lionelehe`), `public/resume.pdf` (`hasResumePdf: true`), `public/google69971c601d2409b3.html`, monochrome portrait (`public/media/portrait.webp`, `33.9 KB`), and merged 5 live deployed web builds (`BaruLagi`, `LexIndonesia`, `Traveloop`, `NusaDecarb`, `Adidas Pure Concept`) + enriched `TrustChain UMKM` & `Smart Vegetable Detector` into a unified 17-project catalog (`19.0–98.4 KB` WebP `16:10` covers).
    - Excluded `surya-portfolio/` from Tailwind v4 scanning via `@source not '../../surya-portfolio'` in `src/app/globals.css` so CSS gz stays compact (`13.5 KB` gz), and intentionally declined to port legacy `FormSubmit.co` hardcoded emails, unauthenticated Supabase browser guestbook writes, or `/dashboard` CMS to preserve stateless security (`R8`), zero extra client SDK bloat, and `<= 170 KB` initial JS budgets.

---

## 2. External `[VERIFY]` Confirmations

- **GSAP License (`gsap@3.15.1`):** Confirmed via `gsap.com/licensing` (post-Webflow acquisition, GSAP v3.13+ Standard "No Charge" license includes SplitText, DrawSVGPlugin, Flip, ScrollTrigger, and CustomEase free for commercial and non-commercial use directly from public npm).
- **Lenis CSS (`lenis@1.3.30`):** Confirmed official rules (`html.lenis, html.lenis body { height: auto }`, `.lenis.lenis-smooth { scroll-behavior: auto !important }`, `[data-lenis-prevent] { overscroll-behavior: contain }`, `.lenis.lenis-stopped { overflow: hidden }`, `.lenis.lenis-smooth iframe { pointer-events: none }`).
- **Vercel Analytics / Speed Insights CSP:** Confirmed `https://va.vercel-scripts.com` (`script-src`) and `https://vitals.vercel-insights.com` (`connect-src`); mounted only when `process.env.VERCEL` is present.
- **Lighthouse CI (`@lhci/cli@0.16.1`):** Configured `collect.settings` with `formFactor: "mobile"` and explicit `screenEmulation` (`mobile: true`, `390x844`, `deviceScaleFactor: 2`).

---

## 3. Dependency Registry (M9)

| Package | Kind | Justification |
|---|---|---|
| `next@16.5.0`, `react@19.3.1`, `react-dom@19.3.1` | Runtime | Required App Router / RSC framework from spec §4.1. |
| `zod@^4.6.7` | Runtime | Build-time content schema enforcement (§4.5) and contact API validation (§12.1). |
| `gsap@^3.15.1`, `@gsap/react@^2.1.2` | Runtime | Single animation engine (§4.1) covering ScrollTrigger, SplitText, DrawSVG, Flip, CustomEase, and React context cleanup. |
| `lenis@^1.3.30` | Runtime | Smooth inertial desktop scrolling synchronized to GSAP ticker (§7.2). |
| `@vercel/analytics@^2.0.1`, `@vercel/speed-insights@^2.1.1` | Runtime | Cookieless telemetry and Core Web Vitals collection in Vercel environments (§4.1, §12.3). |
| `tsx`, `vitest`, `@playwright/test`, `@axe-core/playwright`, `@lhci/cli` | Dev | Automated QA scripts, unit tests, E2E browser/no-JS/reduced-motion tests, axe accessibility checks, and Lighthouse CI (§13). |
| `prettier`, `eslint-config-prettier`, `husky`, `lint-staged` | Dev | Code formatting and pre-commit quality gates (§4.1). |
| `sharp` | Dev | Build-time script utility for icon generation (`180/192/512/ico`) and 16:10 WebP cover optimization + blurDataURL calculation. |
