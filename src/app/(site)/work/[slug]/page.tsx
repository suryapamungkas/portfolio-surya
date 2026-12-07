import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAdjacentProjects, getProjectBySlug, projects } from '@/content/projects';
import { buildRouteMetadata } from '@/lib/seo/metadata';
import { buildProjectCreativeWorkJsonLd } from '@/lib/seo/jsonld';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  CaseHero,
  CaseMedia,
  CaseMeta,
  CaseMetrics,
  CaseSection,
  NextProject,
} from '@/components/case/CaseComponents';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return buildRouteMetadata({
      title: 'Project not found',
      description: 'Requested case study could not be located.',
      path: `/work/${slug}`,
    });
  }
  return buildRouteMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
  });
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  const adjacent = getAdjacentProjects(project.slug);

  return (
    <article className="mx-auto max-w-[var(--container)] px-[var(--gutter)] py-16 sm:py-24">
      <JsonLd data={buildProjectCreativeWorkJsonLd(project)} />

      <CaseHero project={project} />
      <CaseMeta project={project} />

      <div className="py-10">
        <CaseMedia media={project.media.cover} priority stackPreview={project.stack} />
      </div>

      <CaseSection index="01" label="Problem" body={project.problem} />
      <CaseSection index="02" label="Solution" body={project.solution} />
      <CaseSection index="03" label="Outcome" body={project.outcome} />

      {project.features && project.features.length > 0 ? (
        <section className="grid gap-6 border-b border-line py-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-accent-text tabular-nums">04</p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal leading-tight tracking-[-0.02em] text-text">
              Key features
            </h2>
          </div>
          <ul role="list" className="space-y-3 lg:col-span-8">
            {project.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3.5 rounded-[var(--r-sm)] border border-line bg-surface-1 px-5 py-4 text-sm leading-relaxed text-text sm:text-base"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent-text"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.decisions && project.decisions.length > 0 ? (
        <section className="grid gap-6 border-b border-line py-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs text-accent-text tabular-nums">
              {project.features && project.features.length > 0 ? '05' : '04'}
            </p>
            <h2 className="mt-2 font-sans text-[length:var(--fs-h3)] font-normal leading-tight tracking-[-0.02em] text-text">
              Key decisions
            </h2>
          </div>
          <ul role="list" className="space-y-6 lg:col-span-8">
            {project.decisions.map((decision) => (
              <li
                key={decision.title}
                className="rounded-[var(--r-md)] border border-line bg-surface-1 p-6"
              >
                <h3 className="font-sans text-xl font-normal text-text">{decision.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-dim">{decision.rationale}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {project.metrics && project.metrics.length > 0 ? (
        <CaseMetrics metrics={project.metrics} />
      ) : null}

      {project.media.gallery && project.media.gallery.length > 0 ? (
        <section className="grid gap-6 border-b border-line py-12 md:grid-cols-2">
          {project.media.gallery.map((item) => (
            <CaseMedia key={item.src} media={item} />
          ))}
        </section>
      ) : null}

      {adjacent ? <NextProject project={adjacent.next} /> : null}
    </article>
  );
}
