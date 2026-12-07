import type { Metadata } from 'next';
import { siteConfig } from '@/content/site.config';
import { projects } from '@/content/projects';
import { experienceItems } from '@/content/experience';
import { certifications } from '@/content/certifications';
import { buildRouteMetadata } from '@/lib/seo/metadata';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { Tag } from '@/components/ui/Tag';
import { Icon } from '@/components/ui/Icon';

export const metadata: Metadata = buildRouteMetadata({
  title: 'About',
  description: `Background, technical capabilities, and engineering principles of ${siteConfig.name}.`,
  path: '/about',
});

const SKILL_GROUPS = [
  {
    group: 'Frontend',
    items: [
      'Next.js',
      'React',
      'TypeScript',
      'Tailwind CSS',
      'HTML5 Canvas',
      'GSAP',
      'Lenis',
      'WebGL2',
    ],
  },
  {
    group: 'Backend & Systems',
    items: [
      'Node.js',
      'FastAPI',
      'Laravel / PHP',
      'Go',
      'PostgreSQL / MySQL',
      'SQLite',
      'Solidity / Foundry',
    ],
  },
  {
    group: 'AI & Data',
    items: [
      'Hybrid RAG (BM25 + pgvector)',
      'LangGraph',
      'Docling / RapidOCR',
      'LLM Evaluation',
      'Scikit-Learn',
      'LiteRT / TensorFlow.js',
      'Transformers.js',
    ],
  },
  {
    group: 'Cloud & Delivery',
    items: ['Docker', 'MLflow', 'GitHub Actions', 'Prometheus', 'Grafana', 'Playwright', 'Vitest'],
  },
] as const;

export default function AboutPage() {
  const countsByYear = Array.from(
    projects.reduce((map, p) => {
      map.set(p.year, (map.get(p.year) ?? 0) + 1);
      return map;
    }, new Map<number, number>()),
  ).sort((a, b) => b[0] - a[0]);

  return (
    <div className="mx-auto max-w-[var(--container)] space-y-20 px-[var(--gutter)] py-16 sm:py-24">
      <header className="grid gap-12 border-b border-line pb-16 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-8">
          <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">About</p>
          <h1
            tabIndex={-1}
            className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-text outline-none"
          >
            {siteConfig.name}
          </h1>
          <p className="font-mono text-sm text-text-dim">{siteConfig.role}</p>

          <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-text">
            <p>
              I am a developer based in Surabaya, Indonesia, building full-stack web products and
              applied AI workflows across TypeScript, Next.js, Python, FastAPI, Laravel, and Go.
            </p>
            <p>
              My focus sits where deterministic software meets probabilistic models: keeping core
              accounting, validation, and permissions strictly testable while applying OCR, hybrid
              retrieval, and on-device inference only where they measurably help users.
            </p>
            <p>
              Every project showcased on this site links directly to inspectable source code,
              architectural notes, and honest prototype scope.
            </p>
          </div>
        </div>

        <div className="flex justify-start lg:col-span-4 lg:justify-end">
          <div
            data-surface="dark"
            className="signal-grid-bg flex aspect-square w-60 flex-col justify-between rounded-[20px] border border-white/12 bg-[var(--c-dark-bg)] p-6 text-[var(--c-dark-text)] shadow-[0_20px_50px_rgb(20_21_23/0.16)]"
          >
            <span className="font-mono text-xs text-[var(--c-dark-dim)]">MONOGRAM</span>
            <svg
              role="img"
              aria-label="SP typographic monogram"
              viewBox="0 0 64 64"
              className="h-24 w-24"
            >
              <path
                d="M27.5 22.5c0-2.5-2.1-4.2-5.3-4.2-3.3 0-5.4 1.6-5.4 4.1 0 2.7 2.4 3.7 5.8 4.6 4.4 1.2 7.5 2.7 7.5 6.9 0 4.4-3.6 7.1-8.8 7.1-4.9 0-8.4-2.5-8.9-6.6h3.9c.4 2.2 2.2 3.4 5 3.4 3 0 4.9-1.4 4.9-3.6 0-2.4-1.9-3.3-5.6-4.3-4.4-1.2-7.6-2.8-7.6-7.2 0-4.3 3.5-7.1 8.8-7.1 4.9 0 8.1 2.5 8.5 6.9h-2.8Z"
                fill="#f5f4f0"
              />
              <path
                d="M35.5 16.2h8.6c5.3 0 8.6 3 8.6 7.8s-3.3 7.8-8.6 7.8h-4.9v8.9h-3.7V16.2Zm3.7 12.4h4.6c3.2 0 5.1-1.6 5.1-4.6s-1.9-4.6-5.1-4.6h-4.6v9.2Z"
                fill="#f5f4f0"
              />
              <circle cx="51" cy="46" r="4" fill="#c8ff4a" />
            </svg>
            <span className="font-mono text-xs text-accent">SURABAYA // WIB</span>
          </div>
        </div>
      </header>

      {/* Builds derived directly from published repositories */}
      <section className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">Activity</p>
          <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
            Builds by year
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {countsByYear.map(([year, count]) => (
            <div key={year} className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6">
              <p className="font-mono text-xs text-text-dim tabular-nums">{year}</p>
              <p className="mt-2 font-sans text-3xl font-normal tracking-[-0.02em] text-text tabular-nums">
                {count} public builds
              </p>
              <p className="mt-2 text-sm text-text-dim">
                Full-stack applications, RAG pipelines, MLOps workflows, and edge AI prototypes.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Grouped skills (strictly no skill bars) */}
      <section className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
            Capabilities
          </p>
          <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
            Technical stack
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.group}
              className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
            >
              <h3 className="font-sans text-xl font-normal tracking-[-0.015em] text-text">
                {group.group}
              </h3>
              <ul role="list" className="mt-4 flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <li key={skill}>
                    <Tag>{skill}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {experienceItems.length > 0 ? (
        <section className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Timeline
            </p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
              Experience &amp; Research
            </h2>
          </div>
          <ul role="list" className="space-y-4 lg:col-span-8">
            {experienceItems.map((item) => (
              <li
                key={item.id}
                className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
              >
                <p className="font-mono text-xs text-accent-text">{item.period}</p>
                <h3 className="mt-1 font-sans text-2xl font-normal text-text">{item.title}</h3>
                <p className="font-mono text-xs text-text-dim">{item.organization}</p>
                <p className="mt-3 text-sm text-text-dim">{item.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {certifications.length > 0 ? (
        <section className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Credentials
            </p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
              Certifications
            </h2>
          </div>
          <ul role="list" className="space-y-4 lg:col-span-8">
            {certifications.map((cert) => (
              <li
                key={cert.credentialUrl}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
              >
                <div>
                  <h3 className="font-sans text-2xl font-normal text-text">{cert.name}</h3>
                  <p className="font-mono text-xs text-text-dim">
                    {cert.issuer} &middot; {cert.issued}
                  </p>
                </div>
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-accent-text underline underline-offset-4"
                >
                  Verify credential
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 className="font-sans text-[length:var(--fs-h2)] font-normal tracking-[-0.03em] text-text">
            Want to review a build or{' '}
            <em className="font-display font-normal text-accent-text italic">talk</em>?
          </h2>
          <p className="mt-2 text-text-dim">
            Reach out directly or browse the case studies in detail.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <MagneticButton href="/contact" transitionLabel="Contact" variant="primary">
            <span>Get in touch</span>
            <Icon name="arrow-right" size={16} />
          </MagneticButton>
          <MagneticButton href="/work" transitionLabel="Work" variant="secondary">
            <span>Explore work</span>
          </MagneticButton>
        </div>
      </section>
    </div>
  );
}
