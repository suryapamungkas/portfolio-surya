import type { Project } from '@/content/schemas';
import { siteConfig } from '@/content/site.config';

export function buildPersonJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.fullName,
    alternateName: [siteConfig.name],
    jobTitle: siteConfig.role,
    description: siteConfig.description,
    url: siteConfig.url,
    image: `${siteConfig.url}${siteConfig.portrait.src}`,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur',
    },
    sameAs: siteConfig.socials.map((s) => s.href),
    knowsAbout: [
      'Full-stack web development',
      'Next.js',
      'React',
      'TypeScript',
      'Python',
      'FastAPI',
      'Laravel',
      'Machine learning',
      'Generative AI',
      'Google Cloud',
      'Retrieval-Augmented Generation (RAG)',
      'MLOps',
    ],
  };
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: `${siteConfig.name} — ${siteConfig.role}`,
    url: siteConfig.url,
    description: siteConfig.description,
    author: {
      '@type': 'Person',
      name: siteConfig.fullName,
      url: siteConfig.url,
    },
  };
}

export function buildProjectCreativeWorkJsonLd(project: Project) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.summary,
    dateCreated: String(project.year),
    url: `${siteConfig.url}/work/${project.slug}`,
    creator: {
      '@type': 'Person',
      name: siteConfig.fullName,
      url: siteConfig.url,
    },
    keywords: [...project.services, ...project.stack],
    ...(project.links.repo ? { codeRepository: project.links.repo } : {}),
  };
}
