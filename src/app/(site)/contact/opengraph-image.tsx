import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';
import { siteConfig } from '@/content/site.config';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = `Contact — ${siteConfig.name}`;

export default function ContactOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'Contact',
    title: "Let's talk",
    subtitle: 'Project-based builds, contract engineering, and full-time opportunities.',
  });
}
