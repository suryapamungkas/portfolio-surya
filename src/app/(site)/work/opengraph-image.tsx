import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';
import { projects } from '@/content/projects';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Selected work — Surya Pamungkas';

export default function WorkOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'Archive',
    title: 'Selected work',
    subtitle: `${projects.length} full-stack web, applied AI, and systems case studies.`,
  });
}
