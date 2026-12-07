import type { Metadata } from 'next';
import Image from 'next/image';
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
  description: `Background, experience, verified certifications, and technical stack of ${siteConfig.fullName}.`,
  path: '/about',
});

const SKILL_GROUPS = [
  {
    group: 'Frontend & UX',
    items: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS',
      'UX Fundamentals',
      'HTML5 Canvas',
      'GSAP & Lenis',
      'WebGL2',
    ],
  },
  {
    group: 'Backend & Systems',
    items: [
      'Python',
      'FastAPI',
      'Node.js',
      'Laravel / PHP',
      'Prisma ORM',
      'Go',
      'PostgreSQL / MySQL',
      'SQLite',
      'Chrome Extensions (MV3)',
    ],
  },
  {
    group: 'AI, ML & Data Science',
    items: [
      'Generative AI',
      'Machine Learning',
      'Deep Learning',
      'Data Science',
      'Prompt Engineering',
      'Hybrid RAG (BM25 + pgvector)',
      'LangGraph',
      'TensorFlow.js / LiteRT',
      'Transformers.js',
    ],
  },
  {
    group: 'Cloud & Delivery',
    items: [
      'Google Cloud',
      'Cloud Computing',
      'Docker',
      'MLflow',
      'GitHub Actions',
      'Prometheus & Grafana',
      'Playwright & Vitest',
    ],
  },
] as const;

const KIND_LABELS = {
  experience: 'Work experience',
  achievement: 'Competition & achievement',
  education: 'Education',
  publication: 'Publication',
} as const;

export default function AboutPage() {
  const primaryCerts = certifications.slice(0, 6);
  const additionalCerts = certifications.slice(6);

  return (
    <div className="mx-auto max-w-[var(--container)] space-y-20 px-[var(--gutter)] py-16 sm:py-24">
      <header className="grid gap-12 border-b border-line pb-16 lg:grid-cols-12 lg:items-center">
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">About</p>
          <h1
            tabIndex={-1}
            className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-text outline-none"
          >
            {siteConfig.fullName}
          </h1>
          <p className="font-mono text-sm text-text-dim">{siteConfig.role}</p>

          <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-text">
            <p>
              I am an Informatics student at Universitas Pembangunan Nasional &ldquo;Veteran&rdquo;
              Jawa Timur in Surabaya, Indonesia (GPA 3.6 / 4.0), focused on full-stack development,
              applied artificial intelligence, and cloud computing.
            </p>
            <p>
              I completed a Full Stack Developer internship at PT Pegiat Ekspor Nusantara building
              cross-border trade platforms and Python RESTful APIs, and was named a National
              Semi-Finalist at DIGDAYA X HACKATHON 2026 organized by Pusat Inovasi Digital Indonesia
              with Bank Indonesia, OJK, and ASPI.
            </p>
            <p>
              My engineering work keeps deterministic data models, validation, and accessibility
              strictly testable while applying OCR, hybrid retrieval, and on-device inference only
              where they solve real constraints.
            </p>
          </div>

          <blockquote className="max-w-[56ch] border-l-2 border-accent-text pl-5 font-display text-xl text-text italic sm:text-2xl">
            &ldquo;{siteConfig.personalQuote}&rdquo;
          </blockquote>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {siteConfig.hasResumePdf ? (
              <MagneticButton href="/resume.pdf" external variant="primary">
                <span>Download CV (PDF)</span>
                <Icon name="arrow-up-right" size={16} />
              </MagneticButton>
            ) : null}
            <MagneticButton href="/work" transitionLabel="Work" variant="secondary">
              <span>View all {projects.length} builds</span>
              <Icon name="arrow-right" size={16} />
            </MagneticButton>
          </div>
        </div>

        {/* Framed Monochrome Editorial Portrait */}
        <div className="flex justify-start lg:col-span-5 lg:justify-end xl:col-span-4">
          <figure
            data-surface="dark"
            className="w-full max-w-[22rem] overflow-hidden rounded-[22px] border border-white/12 bg-[var(--c-dark-bg)] p-4 text-[var(--c-dark-text)] shadow-[0_24px_60px_rgb(20_21_23/0.18)]"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-[#1b1e1f]">
              <Image
                src={siteConfig.portrait.src}
                alt={siteConfig.portrait.alt}
                width={siteConfig.portrait.width}
                height={siteConfig.portrait.height}
                priority
                placeholder={siteConfig.portrait.blurDataURL ? 'blur' : 'empty'}
                blurDataURL={siteConfig.portrait.blurDataURL}
                sizes="(max-width: 1024px) 90vw, 352px"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-2 px-1 font-mono text-[0.7rem] tracking-[0.06em] text-[var(--c-dark-dim)] uppercase">
              <span>Surabaya · WIB</span>
              <span className="inline-flex items-center gap-1.5 text-accent">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                UPN Veteran Jatim
              </span>
            </figcaption>
          </figure>
        </div>
      </header>

      {/* Factual Snapshot Metrics */}
      <section aria-label="Portfolio overview metrics" className="border-b border-line pb-16">
        <ul role="list" className="grid gap-6 md:grid-cols-3">
          <li className="rounded-[var(--r-md)] border border-line bg-surface-1 p-7">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Total projects
            </p>
            <p className="mt-3 font-sans text-4xl font-normal tracking-[-0.03em] text-text tabular-nums sm:text-5xl">
              {projects.length}
            </p>
            <p className="mt-2 text-sm text-text-dim">
              Shipped web platforms, applied AI systems, MLOps pipelines, and edge experiments.
            </p>
          </li>

          <li className="rounded-[var(--r-md)] border border-line bg-surface-1 p-7">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Verified certificates
            </p>
            <p className="mt-3 font-sans text-4xl font-normal tracking-[-0.03em] text-text tabular-nums sm:text-5xl">
              {certifications.length}
            </p>
            <p className="mt-2 text-sm text-text-dim">
              Verifiable credentials across LPPI (DIGDAYA) and Dicoding Indonesia tracks.
            </p>
          </li>

          <li className="rounded-[var(--r-md)] border border-line bg-surface-1 p-7">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Journey since
            </p>
            <p className="mt-3 font-sans text-4xl font-normal tracking-[-0.03em] text-text tabular-nums sm:text-5xl">
              {siteConfig.experienceStartYear}
            </p>
            <p className="mt-2 text-sm text-text-dim">
              Continuous full-stack, AI engineering, and cloud systems practice ·{' '}
              {siteConfig.languages.join(' · ')}.
            </p>
          </li>
        </ul>
      </section>

      {/* Experience, Achievements & Education */}
      {experienceItems.length > 0 ? (
        <section className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Timeline
            </p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
              Experience, Achievements &amp; Education
            </h2>
          </div>
          <ul role="list" className="space-y-4 lg:col-span-8">
            {experienceItems.map((item) => (
              <li
                key={item.id}
                className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-xs text-accent-text">{item.period}</p>
                  <Tag>{KIND_LABELS[item.kind]}</Tag>
                </div>
                <h3 className="mt-3 font-sans text-2xl font-normal tracking-[-0.015em] text-text">
                  {item.title}
                </h3>
                <p className="mt-1 font-mono text-xs text-text-dim">{item.organization}</p>
                <p className="mt-3 text-sm leading-relaxed text-text-dim">{item.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Verified Certifications (6 visible + 11 searchable inside native <details> — MWG search-hidden-content) */}
      {certifications.length > 0 ? (
        <section id="credentials" className="grid gap-8 border-b border-line pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs tracking-[0.1em] text-accent-text uppercase">
              Credentials
            </p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal tracking-[-0.02em] text-text">
              Verified certifications ({certifications.length})
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-text-dim">
              Every credential below links directly to its issuer verification page on Credsverse or
              Dicoding Indonesia.
            </p>
          </div>

          <div className="space-y-6 lg:col-span-8">
            <ul role="list" className="grid gap-4 sm:grid-cols-2">
              {primaryCerts.map((cert) => (
                <li
                  key={cert.credentialUrl}
                  className="flex flex-col justify-between rounded-[var(--r-md)] border border-line bg-surface-1 p-5"
                >
                  <div>
                    <p className="font-mono text-[0.7rem] tracking-[0.08em] text-accent-text uppercase">
                      {cert.issuer}
                    </p>
                    <h3 className="mt-2 font-sans text-lg font-normal leading-snug text-text">
                      {cert.name}
                    </h3>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-3.5">
                    <div className="min-w-0 font-mono text-[0.72rem] text-text-dim">
                      <p className="tabular-nums">Issued: {cert.issued}</p>
                      {cert.credentialId ? (
                        <p className="truncate" title={cert.credentialId}>
                          ID: {cert.credentialId}
                        </p>
                      ) : null}
                    </div>
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Verify ${cert.name} issued by ${cert.issuer}`}
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 font-mono text-xs text-accent-text underline decoration-accent-text/40 underline-offset-4 hover:decoration-accent-text"
                    >
                      <span>Verify</span>
                      <Icon name="arrow-up-right" size={13} />
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            {additionalCerts.length > 0 ? (
              <details className="group rounded-[var(--r-md)] border border-line bg-surface-1/60">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 font-mono text-xs tracking-[0.04em] text-text uppercase transition-colors hover:text-accent-text [&::-webkit-details-marker]:hidden">
                  <span>
                    Show {additionalCerts.length} more verified certificates (
                    {certifications.length} total)
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line text-accent-text transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>

                <div className="border-t border-line p-5">
                  <ul role="list" className="grid gap-4 sm:grid-cols-2">
                    {additionalCerts.map((cert) => (
                      <li
                        key={cert.credentialUrl}
                        className="flex flex-col justify-between rounded-[var(--r-sm)] border border-line bg-bg p-4"
                      >
                        <div>
                          <p className="font-mono text-[0.68rem] tracking-[0.08em] text-accent-text uppercase">
                            {cert.issuer}
                          </p>
                          <p className="mt-1.5 font-sans text-base font-normal leading-snug text-text">
                            {cert.name}
                          </p>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-3">
                          <div className="min-w-0 font-mono text-[0.7rem] text-text-dim">
                            <p className="tabular-nums">Issued: {cert.issued}</p>
                            {cert.credentialId ? (
                              <p className="truncate" title={cert.credentialId}>
                                ID: {cert.credentialId}
                              </p>
                            ) : null}
                          </div>
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Verify ${cert.name} issued by ${cert.issuer}`}
                            className="inline-flex min-h-9 shrink-0 items-center gap-1 font-mono text-xs text-accent-text underline decoration-accent-text/40 underline-offset-4 hover:decoration-accent-text"
                          >
                            <span>Verify</span>
                            <Icon name="arrow-up-right" size={13} />
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            ) : null}
          </div>
        </section>
      ) : null}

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
