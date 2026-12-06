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
import { ScrollThreadLazy } from '@/components/motion/ScrollThreadLazy';
import { SignalFieldLazy } from '@/components/webgl/SignalFieldLazy';
import { Tag } from '@/components/ui/Tag';
import { Icon } from '@/components/ui/Icon';
import { CopyEmailButton } from '@/components/layout/CopyEmailButton';

const STACK_TICKER_ITEMS = [
  'Next.js 16 App Router',
  'TypeScript Strict',
  'FastAPI & Python',
  'LangGraph & Hybrid RAG',
  'pgvector & BM25',
  'Laravel & MySQL',
  'Go Concurrent CLI',
  'LiteRT On-Device ML',
  'WebGL2 Shaders',
  'Prometheus & MLflow',
] as const;

const CAPABILITIES = [
  {
    title: 'Product Engineering',
    description:
      'Accessible TypeScript interfaces, server-rendered Next.js applications, Laravel back-ends, and concurrent Go CLI utilities.',
    tools: ['Next.js 16', 'React 19', 'TypeScript', 'Laravel 10', 'Go'],
    proof: [
      { label: 'Penagihan Piutang Agent', href: '/work/penagihan-piutang' },
      { label: 'TrustChain UMKM', href: '/work/trust-chain' },
      { label: 'Vehicle Reservation System', href: '/work/vehicle-reservation-system' },
    ],
  },
  {
    title: 'AI & Data',
    description:
      'Layout-aware OCR, hybrid BM25 and pgvector retrieval, LLM evaluation harnesses, and offline on-device inference.',
    tools: ['FastAPI', 'LangGraph', 'pgvector', 'LiteRT / TFLite', 'Transformers.js'],
    proof: [
      { label: 'Document Intelligence Pipeline', href: '/work/document-intelligence-pipeline' },
      { label: 'LLM Evaluation Dashboard', href: '/work/llm-evaluation-dashboard' },
      { label: 'FoodLens', href: '/work/food-lens' },
    ],
  },
  {
    title: 'Cloud & Delivery',
    description:
      'Reproducible model pipelines, containerized services, Prometheus and Grafana metrics, and automated test gates.',
    tools: ['Docker', 'MLflow', 'GitHub Actions', 'Prometheus', 'PostgreSQL / SQLite'],
    proof: [
      { label: 'Wine Quality MLOps Pipeline', href: '/work/end-to-end-mlops-wine-quality' },
      { label: 'gocheck CLI', href: '/work/gocheck' },
    ],
  },
] as const;

export default function HomePage() {
  const coverAvailability = getCoverAvailability(featuredProjects);

  return (
    <div className="relative">
      <ScrollThreadLazy />

      {/* 1. Hero */}
      <section
        data-section="hero"
        className="signal-grid-bg relative overflow-hidden border-b border-line"
      >
        <SignalFieldLazy />
        <div className="relative z-10 mx-auto flex min-h-[calc(88svh-4.5rem)] max-w-[var(--container)] flex-col justify-between px-[var(--gutter)] py-14 sm:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-[length:var(--fs-mono)] tracking-[0.04em] text-text-dim uppercase">
              {siteConfig.name} &mdash; {siteConfig.role}
            </p>
            {siteConfig.availability ? (
              <Tag accent>
                Availability: {siteConfig.availability.status} ({siteConfig.availability.updated})
              </Tag>
            ) : null}
          </div>

          <div className="my-auto py-12">
            <Reveal variant="lines">
              <h1
                tabIndex={-1}
                className="font-display text-[length:var(--fs-display)] leading-[0.9] tracking-[-0.03em] text-text outline-none"
              >
                Surya <em className="italic text-accent">Pamungkas</em>
              </h1>
            </Reveal>
            <Reveal variant="fade" delay={0.12}>
              <p className="mt-8 max-w-[46ch] text-xl leading-snug text-text sm:text-2xl">
                {siteConfig.heroStatement}
              </p>
            </Reveal>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton href="/work" transitionLabel="Work" variant="primary">
                <span>See selected work</span>
                <Icon name="arrow-right" size={16} />
              </MagneticButton>
              <MagneticButton href="/contact" transitionLabel="Contact" variant="secondary">
                <span>Get in touch</span>
              </MagneticButton>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-6 font-mono text-xs text-text-dim">
            <span>01 / QUIET SIGNAL</span>
            <span>Scroll to explore</span>
          </div>
        </div>
      </section>

      <Marquee items={STACK_TICKER_ITEMS} />

      {/* 2. Intro statement */}
      <section data-section="intro" className="border-b border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
          <div className="grid gap-6 lg:grid-cols-12">
            <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase lg:col-span-3">
              Positioning
            </p>
            <Reveal variant="scrub-words" className="lg:col-span-9">
              <p className="font-display text-[length:var(--fs-h2)] leading-[1.15] text-text">
                {siteConfig.introStatement}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Selected work */}
      <section data-section="work" className="border-b border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-10 px-[var(--gutter)]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">
                Selected work
              </p>
              <h2 className="mt-2 font-display text-[length:var(--fs-h1)] leading-none text-text">
                Recent <em className="italic text-accent">systems</em>
              </h2>
            </div>
            <TransitionLink
              href="/work"
              transitionLabel="Work"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface-1 px-5 py-2.5 font-mono text-xs text-text transition-colors hover:border-accent/60 hover:text-accent"
            >
              <span>All work ({projects.length})</span>
              <Icon name="arrow-right" size={14} />
            </TransitionLink>
          </div>

          <ProjectList projects={featuredProjects} coverAvailability={coverAvailability} />
        </div>
      </section>

      {/* 4. Capabilities */}
      <section data-section="capabilities" className="border-b border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-12 px-[var(--gutter)]">
          <div>
            <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">
              Capabilities
            </p>
            <h2 className="mt-2 font-display text-[length:var(--fs-h2)] leading-tight text-text">
              Where structure meets <em className="italic text-accent">inference</em>
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {CAPABILITIES.map((cap, idx) => (
              <article
                key={cap.title}
                className="flex flex-col justify-between rounded-[var(--r-md)] border border-line bg-surface-1 p-7"
              >
                <div className="space-y-4">
                  <p className="font-mono text-xs text-text-dim tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h3 className="font-display text-3xl text-text">{cap.title}</h3>
                  <p className="text-sm leading-relaxed text-text-dim">{cap.description}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {cap.tools.map((tool) => (
                      <Tag key={tool}>{tool}</Tag>
                    ))}
                  </div>
                </div>

                <div className="mt-8 border-t border-line pt-4">
                  <p className="font-mono text-[0.72rem] tracking-[0.04em] text-text-dim uppercase">
                    Verified builds
                  </p>
                  <ul role="list" className="mt-2 space-y-1.5">
                    {cap.proof.map((item) => (
                      <li key={item.href}>
                        <TransitionLink
                          href={item.href}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-text underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent"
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

      {/* 5. Process & Engagement */}
      <section data-section="process" className="border-b border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-16 px-[var(--gutter)]">
          <div className="space-y-10">
            <div>
              <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">Process</p>
              <h2 className="mt-2 font-display text-[length:var(--fs-h2)] leading-tight text-text">
                How builds go from brief to <em className="italic text-accent">production</em>
              </h2>
            </div>

            <ol role="list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.processSteps.map((step) => (
                <li
                  key={step.step}
                  className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
                >
                  <p className="font-mono text-xs text-accent tabular-nums">{step.step}</p>
                  <h3 className="mt-3 font-display text-2xl text-text">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-dim">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6 border-t border-line pt-12">
            <p className="font-mono text-xs tracking-[0.04em] text-text-dim uppercase">
              Ways to work together
            </p>
            <div className="grid gap-6 md:grid-cols-3">
              {siteConfig.engagementModels.map((model) => (
                <div
                  key={model.title}
                  className="rounded-[var(--r-md)] border border-line bg-bg p-6"
                >
                  <h3 className="font-display text-2xl text-text">{model.title}</h3>
                  <p className="mt-2 text-sm text-text-dim">{model.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6 & 7. Proof / Certifications rendered only when verifiable data exists */}
      {certifications.length > 0 ? (
        <section
          data-section="certifications"
          className="border-b border-line py-[var(--section-y)]"
        >
          <div className="mx-auto max-w-[var(--container)] space-y-8 px-[var(--gutter)]">
            <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">
              Verified credentials
            </p>
            <ul role="list" className="divide-y divide-line border-y border-line">
              {certifications.map((cert) => (
                <li
                  key={cert.credentialUrl}
                  className="flex flex-wrap items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="font-display text-2xl text-text">{cert.name}</p>
                    <p className="font-mono text-xs text-text-dim">
                      {cert.issuer} &middot; {cert.issued}
                    </p>
                  </div>
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs text-accent underline underline-offset-4"
                  >
                    <span>Verify</span>
                    <Icon name="arrow-up-right" size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* 8. Lab teaser */}
      <section data-section="lab" className="border-b border-line py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] px-[var(--gutter)]">
          <div className="grid gap-8 rounded-[var(--r-md)] border border-line bg-surface-1 p-8 lg:grid-cols-12 lg:items-center lg:p-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">
                Interactive Lab
              </p>
              <h2 className="font-display text-[length:var(--fs-h2)] leading-tight text-text">
                Inspect the math and shaders <em className="italic text-accent">directly</em>
              </h2>
              <p className="max-w-[55ch] text-base text-text-dim">
                Test in-browser k-NN decision boundaries with zero network calls or tune the WebGL2
                Signal Field uniforms live.
              </p>
              <div className="pt-2">
                <TransitionLink
                  href="/lab"
                  transitionLabel="Lab"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-mono text-xs font-medium text-accent-ink"
                >
                  <span>Open the Lab ({labItems.length} experiments)</span>
                  <Icon name="arrow-right" size={15} />
                </TransitionLink>
              </div>
            </div>

            <div className="grid gap-3 lg:col-span-5">
              {labItems.map((item) => (
                <div key={item.id} className="rounded-[var(--r-sm)] border border-line bg-bg p-4">
                  <p className="font-mono text-xs text-accent">{item.code}</p>
                  <p className="mt-1 font-display text-2xl text-text">{item.title}</p>
                  <p className="mt-1 text-xs text-text-dim">{item.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. CTA */}
      <section data-section="cta" className="py-[var(--section-y)]">
        <div className="mx-auto max-w-[var(--container)] space-y-6 px-[var(--gutter)]">
          <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">Contact</p>
          <h2 className="max-w-3xl font-display text-[length:var(--fs-h1)] leading-[0.98] text-text">
            Let&apos;s build something clear and <em className="italic text-accent">reliable</em>.
          </h2>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <MagneticButton href="/contact" transitionLabel="Contact" variant="primary">
              <span>Go to contact form</span>
              <Icon name="arrow-right" size={16} />
            </MagneticButton>
            <CopyEmailButton />
          </div>
        </div>
      </section>
    </div>
  );
}
