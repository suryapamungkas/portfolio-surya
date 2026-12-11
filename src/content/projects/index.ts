import { ProjectSchema, type Project } from '../schemas';
import generatedMedia from '../media.generated.json';
import { baruLagi } from './baru-lagi';
import { lexIndonesiaLegalPlatform } from './lexindonesia-legal-platform';
import { traveloop } from './traveloop';
import { trustChain } from './trust-chain';
import { nusaDecarb } from './nusa-decarb';
import { adidasPureConcept } from './adidas-pure-concept';
import { smartVegetableDetector } from './smart-vegetable-detector';

const mediaMap = generatedMedia as Record<
  string,
  { blurDataURL?: string; width?: number; height?: number }
>;

const rawProjects: Project[] = [
  baruLagi,
  lexIndonesiaLegalPlatform,
  traveloop,
  trustChain,
  nusaDecarb,
  adidasPureConcept,
  smartVegetableDetector,
];

export const projects: Project[] = rawProjects
  .map((project) => {
    const gen = mediaMap[project.slug];
    const enriched: Project = gen?.blurDataURL
      ? {
          ...project,
          media: {
            ...project.media,
            cover: {
              ...project.media.cover,
              blurDataURL: gen.blurDataURL,
              width: gen.width ?? project.media.cover.width,
              height: gen.height ?? project.media.cover.height,
            },
          },
        }
      : project;
    return ProjectSchema.parse(enriched);
  })
  .sort((a, b) => a.order - b.order);

export const featuredProjects: Project[] = projects.filter((p) => p.featured);

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string): { prev: Project; next: Project } | undefined {
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1 || projects.length === 0) return undefined;
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  if (!prev || !next) return undefined;
  return { prev, next };
}
