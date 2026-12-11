# Nur Hidayat Surya Pamungkas — Portfolio

Personal portfolio website of **Nur Hidayat Surya Pamungkas** (_Surya Pamungkas_) — Full Stack Developer & AI Engineer based in Surabaya, Indonesia.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **GSAP 3**, **Lenis**, and a custom raw **WebGL2** shader backdrop under the _Quiet Signal Atelier_ multi-surface design system.

## Highlights

- **Multi-Surface Editorial Design**: Atmospheric dark WebGL2 Hero (`#1b1e1f`) transitioning into a Warm Gallery Alabaster reading surface (`#f5f4f0`) and a curved Deep Obsidian footer (`#141517`), accented with Electric Signal Lime (`#c8ff4a`) and Deep Signal Forest (`#144d39`).
- **Kinetic Interactions & Tiered Motion**:
  - Bidirectional scroll-velocity hero nameplate (`HeroMarquee`)
  - Floating vertical-filmstrip project overview with paired `"View"` cursor orb (`ProjectPreview` & `Cursor`)
  - Double-layer elastic magnetic buttons and navigation (`useMagnetic`)
  - Curved full-viewport page transitions, keyboard command palette (`Ctrl+K` / `/`), and hardware-aware Tier A / B / C motion degradation honoring `prefers-reduced-motion`
- **Curated Case Studies (7 Live Builds)**: BaruLagi, LexIndonesia, Traveloop, TrustChain UMKM, NusaDecarb, Adidas Pure Concept, and Smart Vegetable Detector — with URL-synced category filters and GSAP `Flip` List/Grid switching.
- **Interactive Lab (`/lab`)**: Client-side k-NN Decision Boundary playground and live WebGL2 Signal Field uniform tuner.
- **Stateless Contact & Privacy**: On-demand `/api/email` reveal (no email address in static HTML) and rate-limited `/api/contact` form with honeypot spam defense.
- **Accessibility & Performance Verified**: Zero-JS readable SSR HTML, WCAG 2.2 AA (`axe-core`) audited, CLS `<= 0.05`, and strict gzipped initial JS payload budgets (`<= 170 KB`).

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5 (strict)
- **Styling**: Tailwind CSS v4, custom CSS design tokens (`src/styles/tokens.css`)
- **Motion & Graphics**: GSAP 3 (`ScrollTrigger`, `SplitText`, `Flip`, `DrawSVGPlugin`), Lenis smooth scroll, raw WebGL2 GLSL shader
- **Validation & Testing**: Zod v4, Vitest, Playwright, `@axe-core/playwright`, Lighthouse CI

## Getting Started

### Prerequisites

- Node.js `>= 20` (CI uses Node 24)
- `pnpm` (`corepack enable`)

### Installation & Local Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Configure these values in `.env.local` (and in your Vercel project settings for production):

| Variable                   |  Required  | Description                                                      |
| :------------------------- | :--------: | :--------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`     |    Yes     | Canonical site origin (e.g. `https://suryapamungkas.vercel.app`) |
| `CONTACT_TO_EMAIL`         | Production | Recipient email for `/api/contact` and `/api/email` reveal       |
| `RESEND_API_KEY`           | Production | Resend API key for contact form delivery                         |
| `CONTACT_FROM_EMAIL`       | Production | Verified sender address in Resend                                |
| `UPSTASH_REDIS_REST_URL`   |  Optional  | Upstash Redis endpoint for distributed contact rate limiting     |
| `UPSTASH_REDIS_REST_TOKEN` |  Optional  | Upstash Redis token                                              |

## Scripts

```bash
pnpm dev            # Start local Next.js dev server
pnpm build          # Run content/copy/asset gates + production build
pnpm start          # Serve the production build
pnpm lint           # ESLint check
pnpm typecheck      # TypeScript strict check
pnpm test           # Vitest unit tests
pnpm test:e2e       # Playwright E2E, motion, and axe-core WCAG suite
pnpm check:release  # Strict content validation (no [DRAFT] markers)
pnpm check:bundles  # Verify gzipped route JS/HTML/CSS budgets
```

## Deployment

Recommended host: **Vercel**.

1. Push this repository to GitHub (`main` branch).
2. Import the repository in Vercel (Next.js preset is detected automatically).
3. Add the environment variables from `.env.example` under **Settings -> Environment Variables**.
4. Deploy. GitHub Actions (`.github/workflows/ci.yml`) automatically runs lint, typecheck, unit tests, production build, bundle budgets, Playwright E2E, and Lighthouse CI on push and pull requests.

## Author & Ownership

**Nur Hidayat Surya Pamungkas**

- GitHub: [@suryapamungkas](https://github.com/suryapamungkas)
- LinkedIn: [/in/suryapamungkas](https://www.linkedin.com/in/suryapamungkas)
- Instagram: [@suryauii](https://www.instagram.com/suryauii)

## License

The source code in this repository is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

Personal assets — including portrait photography (`public/media/portrait/`), resume (`public/resume.pdf`), project screenshots, and biographical copy — are © 2026 **Nur Hidayat Surya Pamungkas** and may not be reused to impersonate the author.
