import Image from 'next/image';
import { siteConfig } from '@/content/site.config';
import { featuredProjects, projects } from '@/content/projects';
import { certifications } from '@/content/certifications';
import { labItems } from '@/content/lab';
import { getCoverAvailability } from '@/lib/work/cover-status';
import { ProjectList } from '@/components/work/ProjectList';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { Marquee } from '@/components/motion/Marquee';
import { Reveal } from '@/components/motion/Reveal';
import { HeroMarquee } from '@/components/motion/HeroMarquee';
import { ScrollThreadLazy } from '@/components/motion/ScrollThreadLazy';
import { SignalFieldLazy } from '@/components/webgl/SignalFieldLazy';
import { Tag } from '@/components/ui/Tag';
import { Icon } from '@/components/ui/Icon';

const STACK_TICKER_ITEMS = [
  'Next.js 16 App Router',
  'TypeScript Strict',
  'Python & FastAPI',
  'Generative AI & RAG',
  'Machine & Deep Learning',
  'Google Cloud & Docker',
  'Prisma & PostgreSQL',
  'Laravel & MySQL',
  'Go Concurrent CLI',
  'WebGL2 Shaders',
] as const;

const CAPABILITIES = [
  {
    title: 'Product Engineering',
    description:
      'Accessible TypeScript interfaces, server-rendered Next.js applications, Prisma/Laravel back-ends, Chrome extensions, and concurrent Go CLI utilities.',
    tools: ['Next.js 16', 'React 19', 'TypeScript', 'Prisma', 'Laravel 10', 'Go'],
    proof: [
      { label: 'BaruLagi Marketplace', href: '/work/baru-lagi' },
      { label: 'LexIndonesia & MV3 Extension', href: '/work/lexindonesia-legal-platform' },
      { label: 'Traveloop Route Planner', href: '/work/traveloop' },
    ],
  },
  {
    title: 'AI & Data',
    description:
      'Layout-aware OCR, hybrid BM25 and pgvector retrieval, LangGraph agents, LLM evaluation harnesses, and offline on-device inference.',
    tools: ['Python', 'FastAPI', 'LangGraph', 'pgvector', 'TensorFlow.js', 'Transformers.js'],
    proof: [
      { label: 'Document Intelligence Pipeline', href: '/work/document-intelligence-pipeline' },
      { label: 'Penagihan Piutang Agent', href: '/work/penagihan-piutang' },
      { label: 'Smart Vegetable Detector', href: '/work/smart-vegetable-detector' },
    ],
  },
  {
    title: 'Cloud & Delivery',
    description:
      'Google Cloud back-end foundations, reproducible ML pipelines, containerized services, Prometheus metrics, and automated test gates.',
    tools: ['Google Cloud', 'Docker', 'MLflow', 'GitHub Actions', 'Prometheus', 'PostgreSQL'],
    proof: [
      { label: 'Wine Quality MLOps Pipeline', href: '/work/end-to-end-mlops-wine-quality' },
      { label: 'TrustChain UMKM', href: '/work/trust-chain' },
      { label: 'gocheck CLI', href: '/work/gocheck' },
    ],
  },
] as const;

export default function HomePage() {
  const coverAvailability = getCoverAvailability(featuredProjects);
  const highlightedCerts = certifications.slice(0, 6);

  return (
    <div className="relative bg-[var(--c-light-bg)] text-[var(--c-light-text)]">
      <ScrollThreadLazy />

      {/* 1. Atmospheric Dark Hero with WebGL2 Signal Field, Portrait Medallion, and Kinetic Marquee */}
      <section
        data-section="hero"
        data-surface="dark"
        className="signal-grid-bg relative flex min-h-[calc(94svh-5.5rem)] flex-col justify-between overflow-hidden bg-[var(--c-dark-hero)] text-[var(--c-dark-text)]"
      >
        <SignalFieldLazy />

        {/* Subtle full-canvas calibration crosshair behind middle row */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <svg
            viewBox="0 0 640 640"
            className="h-[min(86vw,580px)] w-[min(86vw,580px)] opacity-70"
            fill="none"
          >
            <circle cx="320" cy="320" r="286" stroke="rgba(245,244,240,0.07)" strokeWidth="1" />
            <circle
              cx="320"
              cy="320"
              r="214"
              stroke="rgba(245,244,240,0.1)"
              strokeWidth="1"
              strokeDasharray="4 8"
            />
            <circle cx="320" cy="320" r="168" stroke="rgba(200,255,74,0.18)" strokeWidth="1" />
            <path d="M320 20V620M20 320H620" stroke="rgba(245,244,240,0.05)" strokeWidth="1" />
          </svg>
        </div>

        {/* Middle Asymmetric Studio Row: Surabaya Pill | Portrait Medallion | Role Block */}
        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[var(--container)] grid-cols-1 items-center gap-10 px-[var(--gutter)] py-10 sm:py-14 lg:grid-cols-12 lg:gap-8">
          {/* Left Floating Location Pill */}
          <div className="order-2 flex justify-start lg:order-1 lg:col-span-4">
            <div className="inline-flex items-center gap-5 rounded-full border border-white/12 bg-[var(--c-dark-bg)]/92 py-3 pr-3 pl-6 shadow-[0_18px_40px_rgb(0_0_0/0.35)] backdrop-blur-sm lg:-ml-[var(--gutter)] lg:rounded-l-none lg:border-l-0 lg:pl-[var(--gutter)]">
              <div className="space-y-0.5">
                <p className="text-sm font-normal leading-tight text-[var(--c-dark-text)]">
                  Located in
                  <br />
                  Surabaya, ID
                </p>
                <p className="font-mono text-[0.68rem] tracking-[0.06em] text-[var(--c-dark-dim)]">
                  07&deg;15&apos;S · 112&deg;45&apos;E
                </p>
              </div>
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-accent">
                <Icon name="globe" size={26} className="globe-spin" />
              </span>
            </div>
          </div>

          {/* Center Monochrome Portrait Medallion framed inside Signal Ring */}
          <div className="order-1 flex justify-center lg:order-2 lg:col-span-4">
            <div className="relative flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full border border-white/12"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-4 right-2 z-20 h-3 w-3 rounded-full border-2 border-[var(--c-dark-hero)] bg-accent shadow-[0_0_16px_rgba(200,255,74,0.75)]"
              />
              <div className="relative h-52 w-52 overflow-hidden rounded-full border-2 border-white/20 bg-[var(--c-dark-bg)] shadow-[0_28px_72px_rgb(0_0_0/0.55)] sm:h-64 sm:w-64 lg:h-72 lg:w-72">
                <Image
                  src={siteConfig.portrait.src}
                  alt={siteConfig.portrait.alt}
                  width={siteConfig.portrait.width}
                  height={siteConfig.portrait.height}
                  priority
                  fetchPriority="high"
                  placeholder={siteConfig.portrait.blurDataURL ? 'blur' : 'empty'}
                  blurDataURL={siteConfig.portrait.blurDataURL}
                  sizes="(max-width: 640px) 208px, (max-width: 1024px) 256px, 288px"
                  className="h-full w-full object-cover object-top contrast-[1.06] brightness-[0.96]"
                />
              </div>
            </div>
          </div>

          {/* Right Diagonal Arrow + Editorial Role Block */}
          <div className="order-3 max-w-md space-y-4 lg:col-span-4 lg:justify-self-end">
            <Icon name="arrow-down-right" size={26} className="text-accent" />
            <div className="space-y-1 text-2xl font-normal leading-[1.2] tracking-[-0.02em] text-[var(--c-dark-text)] sm:text-[1.95rem]">
              <p>Full Stack Developer</p>
              <p className="text-[var(--c-dark-text)]/80">&amp; AI Engineer</p>
            </div>
            <p className="max-w-[38ch] text-sm leading-relaxed text-[var(--c-dark-dim)]">
              {siteConfig.heroStatement}
            </p>
            {siteConfig.availability ? (
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/30 px-3.5 py-1.5 font-mono text-xs text-[var(--c-dark-text)]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                <span>
                  {siteConfig.availability.status} ({siteConfig.availability.updated})
                </span>
              </div>
            ) : null}
          </div>
        </div>

        {/* Bottom Giant Sweeping Kinetic Name Ticker (holds the page's single <h1>) */}
        <div className="relative z-10 mt-auto pt-4">
          <HeroMarquee />
        </div>
      </section>

      {/* 2. Warm Gallery Intro + Personal Quote + Overlapping Magnetic "About me" Orb */}
      <section data-section="intro" className="py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="space-y-8 lg:col-span-7 xl:col-span-8">
              <Reveal variant="scrub-words">
                <p className="font-sans text-[length:clamp(1.55rem,2.6vw,2.55rem)] font-normal leading-[1.28] tracking-[-0.02em] text-[var(--c-light-text)]">
                  {siteConfig.introStatement}
                </p>
              </Reveal>

              <blockquote className="border-l-2 border-accent-text pl-5 font-display text-xl text-[var(--c-light-text)] italic sm:text-2xl">
                &ldquo;{siteConfig.personalQuote}&rdquo;
              </blockquote>

              <dl className="grid max-w-2xl grid-cols-3 gap-6 border-t border-line pt-6">
                <div>
                  <dt className="font-mono text-[0.7rem] tracking-[0.08em] text-[var(--c-light-dim)] uppercase">
                    Builds
                  </dt>
                  <dd className="mt-1 font-sans text-2xl font-normal text-[var(--c-light-text)] tabular-nums sm:text-3xl">
                    {projects.length}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.7rem] tracking-[0.08em] text-[var(--c-light-dim)] uppercase">
                    Credentials
                  </dt>
                  <dd className="mt-1 font-sans text-2xl font-normal text-[var(--c-light-text)] tabular-nums sm:text-3xl">
                    {certifications.length}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[0.7rem] tracking-[0.08em] text-[var(--c-light-dim)] uppercase">
                    Active since
                  </dt>
                  <dd className="mt-1 font-sans text-2xl font-normal text-[var(--c-light-text)] tabular-nums sm:text-3xl">
                    {siteConfig.experienceStartYear}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col items-start justify-between gap-8 lg:col-span-5 xl:col-span-4">
              <Reveal variant="fade" delay={0.1}>
                <p className="max-w-[34ch] text-base leading-relaxed text-[var(--c-light-dim)]">
                  Completed a Full Stack Developer internship at PT Pegiat Ekspor Nusantara and
                  reached National Semi-Finalist at DIGDAYA X HACKATHON 2026.
                </p>
              </Reveal>

              <div className="flex flex-wrap items-center gap-6 pt-2 lg:w-full lg:justify-between">
                {siteConfig.hasResumePdf ? (
                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.04em] text-accent-text uppercase underline decoration-accent-text/40 underline-offset-6 transition-colors hover:decoration-accent-text"
                  >
                    <span>Download CV (PDF)</span>
                    <Icon name="arrow-up-right" size={14} />
                  </a>
                ) : null}

                <MagneticButton href="/about" transitionLabel="About" shape="orb" variant="primary">
                  <span>About me</span>
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Selected Work — Editorial Gallery List + Filmstrip Preview */}
      <section data-section="work" className="pb-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-10 px-[var(--gutter)]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">
                Recent work
              </p>
              <h2 className="mt-2 font-sans text-[length:var(--fs-h2)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--c-light-text)]">
                Selected{' '}
                <em className="font-display font-normal text-accent-text italic">systems</em>
              </h2>
            </div>
            <p className="font-mono text-xs text-[var(--c-light-dim)]">
              {String(featuredProjects.length).padStart(2, '0')} featured &middot; {projects.length}{' '}
              total builds
            </p>
          </div>

          <ProjectList projects={featuredProjects} coverAvailability={coverAvailability} />

          <div className="flex justify-center pt-6">
            <MagneticButton href="/work" transitionLabel="Work" variant="secondary">
              <span>
                More work{' '}
                <sup className="ml-0.5 font-mono text-xs text-accent-text">{projects.length}</sup>
              </span>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 4. Capabilities on Light Gallery Grid */}
      <section data-section="capabilities" className="border-t border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)]">
          <div className="max-w-3xl">
            <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">
              Capabilities
            </p>
            <h2 className="mt-3 font-sans text-[length:var(--fs-h2)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--c-light-text)]">
              Where structure meets{' '}
              <em className="font-display font-normal text-accent-text italic">inference</em>
            </h2>
          </div>

          <div className="grid gap-10 lg:grid-cols-3">
            {CAPABILITIES.map((cap, idx) => (
              <article
                key={cap.title}
                className="flex flex-col justify-between border-t border-line pt-7"
              >
                <div className="space-y-4">
                  <p className="font-mono text-xs text-[var(--c-light-dim)] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h3 className="font-sans text-2xl font-normal tracking-[-0.02em] text-[var(--c-light-text)] sm:text-3xl">
                    {cap.title}
                  </h3>
                  <p className="text-[0.95rem] leading-relaxed text-[var(--c-light-dim)]">
                    {cap.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {cap.tools.map((tool) => (
                      <Tag key={tool}>{tool}</Tag>
                    ))}
                  </div>
                </div>

                <div className="mt-8 border-t border-line pt-4">
                  <p className="font-mono text-[0.7rem] tracking-[0.1em] text-[var(--c-light-dim)] uppercase">
                    Verified builds
                  </p>
                  <ul role="list" className="mt-2.5 space-y-1.5">
                    {cap.proof.map((item) => (
                      <li key={item.href}>
                        <TransitionLink
                          href={item.href}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--c-light-text)] underline decoration-line underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                        >
                          <span>{item.label}</span>
                          <Icon name="arrow-up-right" size={12} />
                        </TransitionLink>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Stack Ticker */}
      <Marquee items={STACK_TICKER_ITEMS} />

      {/* 5. Process & Engagement */}
      <section data-section="process" className="py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)]">
          <div className="space-y-10">
            <div>
              <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">
                Process
              </p>
              <h2 className="mt-3 font-sans text-[length:var(--fs-h2)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--c-light-text)]">
                From brief to{' '}
                <em className="font-display font-normal text-accent-text italic">production</em>
              </h2>
            </div>

            <ol role="list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.processSteps.map((step) => (
                <li
                  key={step.step}
                  className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
                >
                  <p className="font-mono text-xs font-medium text-accent-text tabular-nums">
                    {step.step}
                  </p>
                  <h3 className="mt-3 font-sans text-xl font-normal tracking-[-0.015em] text-[var(--c-light-text)]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--c-light-dim)]">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6 border-t border-line pt-12">
            <p className="font-mono text-xs tracking-[0.12em] text-[var(--c-light-dim)] uppercase">
              Ways to work together
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {siteConfig.engagementModels.map((model) => (
                <div
                  key={model.title}
                  className="rounded-[var(--r-md)] border border-line bg-[var(--c-light-bg)] p-6"
                >
                  <h3 className="font-sans text-xl font-normal tracking-[-0.015em] text-[var(--c-light-text)]">
                    {model.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--c-light-dim)]">
                    {model.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Verified Credentials Highlight (6 of 17 shown, full list on /about#credentials) */}
      {highlightedCerts.length > 0 ? (
        <section
          data-section="certifications"
          className="border-t border-line py-[var(--section-y)]"
        >
          <div className="mx-auto max-w-[var(--container)] space-y-10 px-[var(--gutter)]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">
                  Verified credentials
                </p>
                <h2 className="mt-2 font-sans text-[length:var(--fs-h2)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--c-light-text)]">
                  Certifications &amp;{' '}
                  <em className="font-display font-normal text-accent-text italic">validation</em>
                </h2>
              </div>

              <TransitionLink
                href="/about#credentials"
                transitionLabel="About"
                className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-[0.04em] text-accent-text uppercase underline decoration-accent-text/40 underline-offset-6 transition-colors hover:decoration-accent-text"
              >
                <span>All {certifications.length} credentials</span>
                <Icon name="arrow-right" size={14} />
              </TransitionLink>
            </div>

            <ul role="list" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {highlightedCerts.map((cert) => (
                <li
                  key={cert.credentialUrl}
                  className="flex flex-col justify-between rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
                >
                  <div>
                    <p className="font-mono text-[0.7rem] tracking-[0.08em] text-accent-text uppercase">
                      {cert.issuer}
                    </p>
                    <h3 className="mt-2 font-sans text-lg font-normal leading-snug text-[var(--c-light-text)]">
                      {cert.name}
                    </h3>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="font-mono text-xs text-[var(--c-light-dim)] tabular-nums">
                      {cert.issued}
                    </span>
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify ${cert.name} issued by ${cert.issuer}`}
                      className="inline-flex min-h-9 items-center gap-1.5 font-mono text-xs text-accent-text underline decoration-accent-text/40 underline-offset-4 hover:decoration-accent-text"
                    >
                      <span>Verify</span>
                      <Icon name="arrow-up-right" size={13} />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 7. Interactive Lab — Dark Obsidian Bento Showcase (Original Differentiator) */}
      <section data-section="lab" className="pb-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
          <div
            data-surface="dark"
            className="grid gap-10 rounded-[24px] border border-white/10 bg-[var(--c-dark-bg)] p-8 text-[var(--c-dark-text)] shadow-[0_24px_64px_rgb(20_21_23/0.16)] lg:grid-cols-12 lg:items-center lg:p-14"
          >
            <div className="space-y-5 lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.12em] text-accent uppercase">
                Interactive Lab
              </p>
              <h2 className="font-sans text-[length:var(--fs-h2)] font-normal leading-[1.08] tracking-[-0.03em] text-[var(--c-dark-text)]">
                Inspect the math and shaders{' '}
                <em className="font-display font-normal text-accent italic">directly</em>
              </h2>
              <p className="max-w-[52ch] text-base leading-relaxed text-[var(--c-dark-dim)]">
                Test in-browser k-NN decision boundaries with zero network calls or tune the WebGL2
                Signal Field uniforms live in your viewport.
              </p>
              <div className="pt-2">
                <MagneticButton href="/lab" transitionLabel="Lab" variant="accent">
                  <span>Open the Lab ({labItems.length} experiments)</span>
                  <Icon name="arrow-right" size={15} />
                </MagneticButton>
              </div>
            </div>

            <div className="grid gap-4 lg:col-span-5">
              {labItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[var(--r-md)] border border-white/12 bg-[var(--c-dark-surface-1)] p-5"
                >
                  <p className="font-mono text-xs tracking-[0.06em] text-accent">{item.code}</p>
                  <p className="mt-1.5 font-sans text-xl font-normal tracking-[-0.015em] text-[var(--c-dark-text)]">
                    {item.title}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--c-dark-dim)]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
