# Implementation Plan — "Quiet Signal" Portfolio

> Derived from `AGENTS.md` (moved from `PORTFOLIO_AGENT_SPEC.md` v1.0).
> Target: Full-stack portfolio for Surya Pamungkas ("Full Stack Developer building AI-powered products") built with Next.js App Router, TypeScript strict, Tailwind CSS v4, GSAP, Lenis, and raw WebGL2.

---

## 1. Milestones (Phases)

| Phase | Scope | Acceptance Criteria |
|---|---|---|
| **Phase 0 — Setup & Planning** | Tooling (`pnpm`, Next.js App Router, TypeScript strict, Tailwind v4, ESLint, Prettier, Husky, lint-staged, Vitest, Playwright, axe-core, Lighthouse CI), `docs/*`, `site.config.ts`, zod schemas, `scripts/check-*.ts`, `.github/workflows/ci.yml` skeleton. | `pnpm build` passes; `pnpm check:content` and `pnpm check:copy` pass (draft comments allowed as warnings until Phase 4/owner sign-off). |
| **Phase 1 — Static Foundation (No JS)** | Design tokens (`tokens.css`), `next/font/google` (`Instrument Serif`, `Geist`, `Geist Mono`), global shell (`SkipLink`, `Header`, `Footer`), all routes (`/`, `/work`, `/work/[slug]`, `/about`, `/lab`, `/contact`, `/404`, `error`, `loading`), dynamic OG images, JSON-LD (`Person`, `WebSite`, `CreativeWork`), `sitemap.ts`, `robots.ts`, icon set, `/api/contact` + `/api/email`, security headers. | `pnpm build` passes; `curl.exe` HTML contains name, role, project titles; zero email addresses in static HTML (R8); viewport allows zoom (R3); Playwright no-JS suite passes; heading outline strict. |
| **Phase 2 — Motion Engine** | `MotionProvider` (Tier A/B/C + FPS probe + `localStorage['sp-reduced']` override + live `prefers-reduced-motion` listener), `SmoothScroll` (Lenis + GSAP ticker), `Reveal` (SplitText after `document.fonts.ready`), `Header` hide/show, `MenuOverlay` (native `<dialog>` + staggered links), `TransitionProvider` / `TransitionLink` (Signal Wipe state machine with 3 s failsafe, `popstate` short fade, `h1` focus hand-off, polite `aria-live`), `Preloader` (Nusantara Boot Sequence with real `fonts.ready` progress + 2.4 s hard cap), inline §4.2 `motion-failed` failsafe. | Rapid-click 20x does not trap overlay; back/forward works cleanly; failsafe forces reveal within 3 s; focus lands on destination `<h1>`; heap usage stable across 30 navigations; planner review checkpoint completed. |
| **Phase 3 — Signature Interactions** | `SignalField` (raw WebGL2 full-screen fragment shader with adaptive resolution & context-lost recovery, CSS radial fallback), `ScrollThread` (SVG `<path>` along `[data-section]` anchors + DrawSVG scrub), `ProjectList` + `ProjectRow` + single shared `ProjectPreview` (`quickTo` + `img.decode()`), `ProjectFilter` (URL-synced `?type=` + GSAP `Flip`), `Cursor` (fine pointer + Tier A), `MagneticButton`, `TextRoll`, `Marquee` (pausable), `LocalTime` Time Bridge (minute-aligned timer), `CommandPalette` (native `<dialog>` + ARIA combobox, `Ctrl/Cmd+K` and `/`, fuzzy search, reduced-effects toggle). | All performance budgets hold; Tier B and Tier C fallbacks verified. |
| **Phase 4 — Content, Lab & Visuals** | 12 project case studies grounded strictly in public GitHub repo metadata & READMEs, Lab L1 (`DecisionBoundary` k-NN playground with keyboard & click placement) and Lab L2 (`SignalTuner` live shader controls), 12 abstract 16:10 WebP cover images generated and optimized (`<= 180 KB`, `blurDataURL`). | Zod schemas pass for all content; R1, R2, R5, R6, S10 verified; zero fabricated facts or metrics. |
| **Phase 5 — Hardening & QA** | Playwright full matrix (`chromium`, `reduced-motion`, `no-js`, mobile `390x844`), axe-core zero serious/critical across all routes, CLS <= 0.05 guard, Vitest unit tests, Mobile Lighthouse CI runs, bundle size audit (`<= 170 KB` initial JS gz, lazy chunk budgets), WebGL `getContext -> null` failure drill, 4x CPU throttle scroll/long-task audit, `ponytail-review` diff audit, full `docs/QA_REPORT.md`. | All automated gates green; every Defect Register ID (R1-R11, S1-S11) verified closed or logged `BLOCKED(owner)`. |
| **Phase 6 — Launch & After** | Custom domain purchase/DNS, 308 redirect from `suryapamungkas.vercel.app`, Resend API key & verified sender, Upstash KV rate limiter, Search Console & sitemap submission, optional stretch goals (Indonesian locale, light theme, L3 LLM Q&A). | `BLOCKED(owner)` until domain, email provider credentials, and owner review are supplied. |

---

## 2. Top Risks & Mitigations

1. **App Router transition readiness vs. overlay trap (`TransitionProvider`)**
   - *Risk:* Next.js App Router navigation events or cached soft navigations can stall before `useLayoutEffect` fires, trapping users behind the Signal Wipe overlay.
   - *Mitigation:* State machine stored in refs, same-URL guard, 3 s hard timeout failsafe forcing reveal, `popstate` bypass using a <= 250 ms opacity fade, plus Playwright 20x rapid-click stress test.
2. **Initial JS bundle budget (`<= 170 KB` gzipped)**
   - *Risk:* React 19 + Next 16 + GSAP + SplitText + DrawSVG + Flip + Lenis can approach or exceed 170 KB gzipped on initial routes if heavy widgets leak into the main chunk.
   - *Mitigation:* Dynamically import `SignalField`, `CommandPalette`, `LabShell` (`DecisionBoundary`, `SignalTuner`), `Cursor`, and `ScrollThread` (`next/dynamic` with `ssr: false`); audit exact gzipped sizes in `.next/static/chunks` after production build.
3. **Font loading & `SplitText` CLS / line-split misalignment**
   - *Risk:* Running `SplitText` before `document.fonts.ready` produces broken line masks and shifts layout during reveal.
   - *Mitigation:* Use `next/font/google` with `display: 'swap'`, gate `SplitText.create` on `document.fonts.ready` with `autoSplit: true`, keep server HTML readable without JS, and apply the 4 s `motion-failed` failsafe in `<head>`.
4. **Windows toolchain / Lighthouse CI / Playwright headless quirks**
   - *Risk:* `@lhci/cli` on Windows can fail finding Chrome or spawning `pnpm start` cleanly, and WebGL in headless Chromium can vary by GPU/SwiftShader flags.
   - *Mitigation:* Point Lighthouse CI to Playwright's Chromium binary if needed, fall back to direct `npx lighthouse` invocations if `@lhci/cli` fails on Windows, and test WebGL context creation & failure paths explicitly.
5. **Truthfulness & missing owner inputs (M1 / S10)**
   - *Risk:* Fabricating metrics, client names, experience timelines, or unverified certificates violates M1, M11, and S10.
   - *Mitigation:* Ground all 12 projects strictly in fetched GitHub repository metadata and READMEs; omit Proof, Certifications, and Timeline sections cleanly until verifiable owner records are supplied in `docs/OWNER_TODO.md`; mark all draft copy clearly for owner review.

---

## 3. Open Questions for Owner

Tracked in full in [`docs/OWNER_TODO.md`](./OWNER_TODO.md):
- Preferred custom domain (currently defaulting canonical URL to `https://suryapamungkas.vercel.app`).
- Availability status and last-updated month (pill hidden until confirmed).
- Verifiable certificates (name, issuer, date, credential URL/ID) — previous site stored unattributed images in Supabase.
- Experience/education timeline & published research paper venue/URL.
- Confirmation of `vehicle-reservation-system` client/context, engagement pricing ranges (if any), and `/resume.pdf` asset.
- Resend API key & Upstash Redis credentials for production email delivery and distributed rate limiting.
