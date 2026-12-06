import type { Metadata } from 'next';
import { projects } from '@/content/projects';
import { getCoverAvailability } from '@/lib/work/cover-status';
import { buildRouteMetadata } from '@/lib/seo/metadata';
import { WorkDirectory } from '@/components/work/WorkDirectory';

export const metadata: Metadata = buildRouteMetadata({
  title: 'Selected work',
  description:
    'Filterable archive of full-stack web applications, AI systems, MLOps pipelines, and experiments built by Surya Pamungkas.',
  path: '/work',
});

export default function WorkPage() {
  const coverAvailability = getCoverAvailability(projects);

  return (
    <section className="mx-auto max-w-[var(--container)] space-y-12 px-[var(--gutter)] py-16 sm:py-24">
      <header className="space-y-4 border-b border-line pb-10">
        <p className="font-mono text-xs tracking-[0.04em] text-accent uppercase">Archive</p>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1
            tabIndex={-1}
            className="font-display text-[length:var(--fs-h1)] leading-none text-text outline-none"
          >
            Selected <em className="italic text-accent">work</em>
          </h1>
          <span className="font-mono text-sm text-text-dim tabular-nums">
            {projects.length} builds documented
          </span>
        </div>
        <p className="max-w-[60ch] text-base text-text-dim">
          Every case study below summarizes architecture, engineering trade-offs, and documented
          results directly from published repositories.
        </p>
      </header>

      <WorkDirectory projects={projects} coverAvailability={coverAvailability} />
    </section>
  );
}
