import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/seo/og';

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = 'Interactive Lab — Surya Pamungkas';

export default function LabOpenGraphImage() {
  return renderOgCard({
    eyebrow: 'Experiments',
    title: 'Interactive Lab',
    subtitle: 'Client-side decision boundaries and WebGL2 Signal Field tuning.',
  });
}
