# Owner Content Intake & Pending Items

> Tracks all 16 items from `AGENTS.md` §16.
> Pre-filled values were retrieved from public owner-published profiles (`api.github.com/users/suryapamungkas` and `suryapamungkas.vercel.app`). Anything unverified or missing is listed below for owner confirmation.

---

## Summary Status

| # | Item (§16) | Status | Current State / Notes |
|---|---|---|---|
| 1 | Display name, name variants, canonical role string | `[DRAFT]` Needs confirmation | Pre-filled: `"Surya Pamungkas"`, variant `"Nur Hidayat Surya Pamungkas"` (from GitHub), canonical role `"Full Stack Developer building AI-powered products"` (`[DRAFT]`). |
| 2 | Custom domain (or confirm staying on `vercel.app`) | `BLOCKED(owner)` | Currently defaults to `https://suryapamungkas.vercel.app` via `NEXT_PUBLIC_SITE_URL`. Needed for S9 (308 redirect + final canonical). |
| 3 | Timezone (IANA) & availability status + date | Partial (`Asia/Jakarta` set; availability hidden) | Location `"Surabaya, Jawa Timur"` -> `Asia/Jakarta` used in Time Bridge. Availability pill is hidden until owner supplies `{ status, updated }`. |
| 4 | Short bio (<= 120 words) + 1-sentence positioning | `[DRAFT]` Needs confirmation | Using draft copy grounded in public repositories and candidate 1 hero statement (§6.9). |
| 5 | Portrait photo (or confirm monogram) | Using SP monogram | Spec §5.5 permits SVG typographic monogram while portrait photo (>= 1600 px) is absent. |
| 6 | 4–6 projects (title, client, role, problem, solution, outcome/metrics, real screenshots/video) | `[DRAFT]` Grounded in 12 public GitHub repos; visual placeholders | All 12 projects use factual text paraphrased from GitHub READMEs & API metadata (`// [DRAFT]`). `vehicle-reservation-system` is accurately marked as a technical assessment for a Fullstack Developer Intern role at PT Sekawan Media Informatika. **Action:** Confirm exact role/context on all 12 entries, review project copy, and replace abstract generated covers with real screenshots/demos. |
| 7 | Certifications (name, issuer, date, verifiable URL/ID) | `BLOCKED(owner)` — section omitted | Old site stored certificate image files in Supabase without issuer or credential URL. Certifications section is omitted until verifiable URLs are provided (M11, S10). |
| 8 | Education, experience timeline & publication details | `BLOCKED(owner)` — timeline omitted | Missing dates, institution/company names, and publication link for predictive/classification research. `/about` currently shows repo activity by year instead of an unverified timeline. |
| 9 | Testimonials (name, role, permission) | Optional — omitted | Proof/testimonial section omitted per §6.2 ("Render only if real data exists"). |
| 10 | Social links (GitHub, LinkedIn, X, others) | Partial (GitHub + LinkedIn active) | Active: `https://github.com/suryapamungkas` & `https://www.linkedin.com/in/suryapamungkas`. Instagram `https://www.instagram.com/lionelehe` exists on old site (excluded until owner confirms inclusion); no X account found. |
| 11 | Contact email, preferred response time, spam provider choice | Partial (`.env.local` set; prod email/KV blocked) | Public GitHub email placed **only** in `.env.local` (`CONTACT_TO_EMAIL`). **Blocked for production:** `RESEND_API_KEY` + verified sender domain, `UPSTASH_REDIS_REST_URL` / `TOKEN`, preferred response-time copy, and optional Cloudflare Turnstile decision. |
| 12 | Resume PDF (`/resume.pdf`) | `BLOCKED(owner)` | No `/resume.pdf` exists yet. Download CV action is hidden in UI and Command Palette until file is placed in `public/resume.pdf`. |
| 13 | Engagement models & "starting at" signals | `[DRAFT]` Models listed; no pricing | Lists project-based, contract, and full-time engagement types without invented pricing. Owner decision needed on whether to include starting-at ranges. |
| 14 | Nusantara Boot Sequence greeting words | `[DRAFT]` Spec §7.5 defaults | Using: `Halo`, `Sugeng rawuh`, `Wilujeng sumping`, `Om Swastiastu`, `Horas`, `Hello`. Confirm spelling & cultural selection. |
| 15 | Analytics preference | Configured for Vercel | `@vercel/analytics` and `@vercel/speed-insights` mounted when `process.env.VERCEL` is set. Confirm preference. |
| 16 | Stretch goals (L3 Ask the Portfolio, Indonesian locale, light theme) | Deferred (Phase 6) | L3 is off/not shipped by default; Indonesian locale (`next-intl`) and light theme await owner opt-in. |
