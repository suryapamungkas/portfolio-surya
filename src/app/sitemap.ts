import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { getBuildMeta, siteConfig } from '@/content/site.config';

export default function sitemap(): MetadataRoute.Sitemap {
  const { updated } = getBuildMeta();
  const baseDate = new Date(`${updated}-01T00:00:00.000Z`);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, lastModified: baseDate, priority: 1 },
    { url: `${siteConfig.url}/work`, lastModified: baseDate, priority: 0.9 },
    { url: `${siteConfig.url}/about`, lastModified: baseDate, priority: 0.8 },
    { url: `${siteConfig.url}/lab`, lastModified: baseDate, priority: 0.7 },
    { url: `${siteConfig.url}/contact`, lastModified: baseDate, priority: 0.8 },
  ];

  const caseRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${siteConfig.url}/work/${project.slug}`,
    lastModified: new Date(`${project.year}-01-01T00:00:00.000Z`),
    priority: project.featured ? 0.85 : 0.75,
  }));

  return [...staticRoutes, ...caseRoutes];
}
