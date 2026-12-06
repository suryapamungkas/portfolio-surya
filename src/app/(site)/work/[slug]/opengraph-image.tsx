import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';
import { getProjectBySlug, projects } from '@/content/projects';
import generatedMedia from '@/content/media.generated.json';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Case study — Surya Pamungkas';

const mediaMap = generatedMedia as Record<string, { ogDataURL?: string }>;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function CaseOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const coverSrc = project ? mediaMap[project.slug]?.ogDataURL : undefined;

  return renderOgCard({
    eyebrow: project
      ? `Case ${String(project.order).padStart(2, '0')} // ${project.type}`
      : 'Case Study',
    title: project?.title ?? 'Case study',
    subtitle: project?.summary,
    coverSrc,
  });
}
