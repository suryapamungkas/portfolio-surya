import type { Metadata } from 'next';
import { siteConfig } from '@/content/site.config';

interface RouteMetadataInput {
  title: string;
  description: string;
  path: string;
}

/**
 * Produces consistent per-route Next.js Metadata without keywords, notranslate, or zoom locks.
 */
export function buildRouteMetadata({ title, description, path }: RouteMetadataInput): Metadata {
  const fullTitle = `${title} — ${siteConfig.name}`;
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: 'website',
      siteName: siteConfig.name,
      locale: 'en_US',
      url: path,
      title: fullTitle,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
  };
}
