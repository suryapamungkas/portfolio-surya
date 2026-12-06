import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';
import { siteConfig } from '@/content/site.config';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `${siteConfig.name} — ${siteConfig.role}`;

export default function OpenGraphImage() {
  return renderOgCard({
    eyebrow: 'Portfolio',
    title: siteConfig.name,
    subtitle: siteConfig.heroStatement,
  });
}
