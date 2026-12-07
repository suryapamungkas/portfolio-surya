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
    <section className="mx-auto max-w-[var(--container)] space-y-14 px-[var(--gutter)] py-16 sm:py-24">
      <header className="max-w-4xl space-y-6">
        <p className="font-mono text-xs tracking-[0.12em] text-accent-text uppercase">Archive</p>
        <h1
          tabIndex={-1}
          className="font-sans text-[length:var(--fs-h1)] font-normal leading-[1.03] tracking-[-0.03em] text-text outline-none"
        >
          Engineering clear,{' '}
          <em className="font-display font-normal text-accent-text italic">intelligent</em> web
          systems
        </h1>
        <p className="max-w-[58ch] text-base leading-relaxed text-text-dim">
          Every case study below summarizes architecture, engineering trade-offs, and documented
          results directly from published repositories ({projects.length} builds).
        </p>
      </header>

      <WorkDirectory projects={projects} coverAvailability={coverAvailability} />
    </section>
  );
}
