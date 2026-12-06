import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';
import { siteConfig } from '@/content/site.config';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `About — ${siteConfig.name}`;

export default function AboutOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'About',
    title: siteConfig.name,
    subtitle: 'Full-stack engineering, applied AI workflows, and technical capabilities.',
  });
}
