import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import type { MediaAsset, Project } from '@/content/schemas';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { Reveal } from '@/components/motion/Reveal';
import { Tag } from '@/components/ui/Tag';
import { Icon } from '@/components/ui/Icon';
import { CaseMediaParallax } from './CaseMediaParallax';
import { MetricCounter } from './MetricCounter';

export function CaseHero({ project }: { project: Project }) {
  return (
    <header className="space-y-8 border-b border-line pb-12">
      <div className="flex flex-wrap items-center gap-3 font-mono text-xs tracking-[0.08em] text-text-dim uppercase">
        <TransitionLink
          href="/work"
          transitionLabel="Work"
          className="transition-colors hover:text-accent-text"
        >
          &larr; All work
        </TransitionLink>
        <span aria-hidden="true">/</span>
        <span>Case {String(project.order).padStart(2, '0')}</span>
        <span aria-hidden="true">/</span>
        <span className="capitalize">{project.type}</span>
      </div>

      <div className="space-y-5">
        <h1
          tabIndex={-1}
          className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.02] tracking-[-0.03em] text-text outline-none"
        >
          {project.title}
        </h1>
        <p className="max-w-[65ch] text-lg leading-relaxed text-text-dim">{project.summary}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        {project.links.live ? (
          <a
            href={project.links.live}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-btn inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--c-dark-bg)] bg-[var(--c-dark-bg)] px-6 py-2.5 text-sm text-[var(--c-dark-text)]"
          >
            <span>Live deployment</span>
            <Icon name="arrow-up-right" size={15} />
          </a>
        ) : null}
        {project.links.repo ? (
          <a
            href={project.links.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-btn inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-transparent px-6 py-2.5 text-sm text-text"
          >
            <span>GitHub repository</span>
            <Icon name="arrow-up-right" size={15} />
          </a>
        ) : null}
        {project.links.paper ? (
          <a
            href={project.links.paper}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-btn inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-transparent px-6 py-2.5 text-sm text-text"
          >
            <span>Publication</span>
            <Icon name="arrow-up-right" size={15} />
          </a>
        ) : null}
      </div>
    </header>
  );
}

export function CaseMeta({ project }: { project: Project }) {
  return (
    <dl className="grid gap-6 border-b border-line py-8 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <dt className="font-mono text-xs tracking-[0.08em] text-text-dim uppercase">Context</dt>
        <dd className="mt-2 text-sm text-text">{project.client}</dd>
      </div>
      <div>
        <dt className="font-mono text-xs tracking-[0.08em] text-text-dim uppercase">Year</dt>
        <dd className="mt-2 font-mono text-sm text-text tabular-nums">{project.year}</dd>
      </div>
      <div className="sm:col-span-2 lg:col-span-1">
        <dt className="font-mono text-xs tracking-[0.08em] text-text-dim uppercase">Role</dt>
        <dd className="mt-2 text-sm text-text">{project.role}</dd>
      </div>
      <div>
        <dt className="font-mono text-xs tracking-[0.08em] text-text-dim uppercase">Services</dt>
        <dd className="mt-2 flex flex-wrap gap-1.5">
          {project.services.map((s) => (
            <Tag key={s}>{s}</Tag>
          ))}
        </dd>
      </div>
      <div>
        <dt className="font-mono text-xs tracking-[0.08em] text-text-dim uppercase">Stack</dt>
        <dd className="mt-2 font-mono text-xs leading-relaxed text-text-dim">
          {project.stack.join(' · ')}
        </dd>
      </div>
    </dl>
  );
}

export function CaseMedia({
  media,
  priority = false,
  stackPreview,
}: {
  media: MediaAsset;
  priority?: boolean;
  stackPreview?: string[];
}) {
  const diskPath = path.join(process.cwd(), 'public', media.src.replace(/^\/+/, ''));
  const exists = fs.existsSync(diskPath);

  if (!exists) {
    return (
      <figure
        data-surface="dark"
        className="overflow-hidden rounded-[20px] border border-white/10 bg-[var(--c-dark-bg)] p-4 sm:p-8"
      >
        <div
          role="img"
          aria-label={media.alt}
          className="signal-grid-bg relative flex aspect-[16/10] w-full flex-col justify-between rounded-[var(--r-sm)] p-6 sm:p-10"
        >
          <div className="flex items-center justify-between font-mono text-xs text-[var(--c-dark-dim)]">
            <span>VISUAL PLACEHOLDER // 16:10</span>
            <span className="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
          </div>
          <p className="max-w-lg font-mono text-xs leading-relaxed text-[var(--c-dark-dim)]">
            {stackPreview?.join(' · ') || media.alt}
          </p>
        </div>
      </figure>
    );
  }

  return (
    <Reveal variant="mask">
      <figure className="overflow-hidden rounded-[20px] bg-[#1b1e1f] p-3 shadow-[0_24px_64px_rgb(20_21_23/0.14)] sm:p-6">
        <div className="overflow-hidden rounded-[10px]">
          <CaseMediaParallax>
            <Image
              src={media.src}
              alt={media.alt}
              width={media.width}
              height={media.height}
              priority={priority}
              fetchPriority={priority ? 'high' : undefined}
              placeholder={media.blurDataURL ? 'blur' : 'empty'}
              blurDataURL={media.blurDataURL}
              sizes="(max-width: 768px) 94vw, (max-width: 1440px) 88vw, 1440px"
              className="h-full w-full object-cover"
            />
          </CaseMediaParallax>
        </div>
      </figure>
    </Reveal>
  );
}

export function CaseSection({
  index,
  label,
  body,
}: {
  index: string;
  label: string;
  body: string;
}) {
  return (
    <section className="grid gap-6 border-b border-line py-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-24">
          <p className="font-mono text-xs text-accent-text tabular-nums">{index}</p>
          <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal leading-tight tracking-[-0.02em] text-text">
            {label}
          </h2>
        </div>
      </div>
      <div className="lg:col-span-8">
        <p className="max-w-[65ch] text-base leading-[1.72] text-text sm:text-lg">{body}</p>
      </div>
    </section>
  );
}

export function CaseMetrics({ metrics }: { metrics: NonNullable<Project['metrics']> }) {
  return (
    <section className="grid gap-6 border-b border-line py-12 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="font-mono text-xs tracking-[0.08em] text-accent-text">VERIFIED FIGURES</p>
        <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal leading-tight tracking-[-0.02em] text-text">
          Documented metrics
        </h2>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
          >
            <p className="font-mono text-xs text-text-dim uppercase">{metric.label}</p>
            <p className="mt-3 font-sans text-3xl font-normal tracking-[-0.02em] text-text tabular-nums">
              <MetricCounter value={metric.value} />
            </p>
            <p className="mt-4 font-mono text-xs text-text-dim">
              Source:{' '}
              <a
                href={metric.source}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-line underline-offset-4 hover:text-accent-text"
              >
                Repository README
              </a>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NextProject({ project }: { project: Project }) {
  return (
    <section className="pt-16">
      <p className="font-mono text-xs tracking-[0.12em] text-text-dim uppercase">Next case study</p>
      <TransitionLink
        href={`/work/${project.slug}`}
        transitionLabel={`Case ${String(project.order).padStart(2, '0')}`}
        data-cursor="project"
        className="group relative mt-4 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[20px] border border-line bg-surface-1 p-8 transition-[border-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:scale-[1.01] hover:border-text/40 sm:p-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-accent-text transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
        />
        <div>
          <h2 className="font-sans text-[length:var(--fs-h2)] font-normal leading-tight tracking-[-0.03em] text-text transition-colors group-hover:text-accent-text">
            {project.title}
          </h2>
          <p className="mt-3 max-w-[60ch] text-sm text-text-dim">{project.summary}</p>
        </div>
        <Icon
          name="arrow-right"
          size={28}
          className="text-text-dim transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-1.5 group-hover:text-accent-text"
        />
      </TransitionLink>
    </section>
  );
}
