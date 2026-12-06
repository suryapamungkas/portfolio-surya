import { getSiteUrl } from '@/lib/utils/env';

// [DRAFT] Owner confirmation tracked in docs/OWNER_TODO.md (#1, #3, #4, #10, #13, #14)
export interface AvailabilityConfig {
  status: 'open' | 'limited' | 'closed';
  updated: string;
}

export interface SocialLink {
  label: string;
  href: string;
  rel: string;
}

export const siteConfig = {
  name: 'Surya Pamungkas',
  nameVariants: ['Nur Hidayat Surya Pamungkas'], // [DRAFT]
  role: 'Full Stack Developer building AI-powered products', // [DRAFT]
  roleShort: 'Full Stack Developer & AI Engineer', // [DRAFT]
  heroStatement: 'I build web products with intelligence built in — from interface to inference.', // [DRAFT]
  introStatement:
    'I design and build full-stack web applications and applied AI systems across Next.js, TypeScript, FastAPI, and Laravel — focusing on predictable behavior, measurable outcomes, and interfaces that remain clear under real constraints.', // [DRAFT]
  description:
    'Portfolio of Surya Pamungkas — full stack developer building AI-powered web products. Selected work, case studies, and interactive experiments.', // [DRAFT]
  url: getSiteUrl(),
  timezone: 'Asia/Jakarta',
  availability: undefined as AvailabilityConfig | undefined,
  socials: [
    { label: 'GitHub', href: 'https://github.com/suryapamungkas', rel: 'me noopener noreferrer' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/suryapamungkas',
      rel: 'me noopener noreferrer',
    },
  ] satisfies readonly SocialLink[],
  greetings: [
    'Halo',
    'Sugeng rawuh',
    'Wilujeng sumping',
    'Om Swastiastu',
    'Horas',
    'Hello',
  ] as const, // [DRAFT]
  processSteps: [
    {
      step: '01',
      title: 'Understand',
      detail: 'Map user constraints, failure modes, and what the system must actually prove.',
    },
    {
      step: '02',
      title: 'Design',
      detail: 'Define data schemas, interface hierarchy, and degraded fallbacks before writing UI.',
    },
    {
      step: '03',
      title: 'Build',
      detail: 'Implement typed frontends, resilient APIs, and bounded AI inference paths.',
    },
    {
      step: '04',
      title: 'Ship & Learn',
      detail: 'Verify accessibility, latency, and real behavior under constrained network and CPU.',
    },
  ] as const, // [DRAFT]
  engagementModels: [
    {
      title: 'Project-based',
      detail: 'Scoped product slices, AI feature integrations, or end-to-end web builds.',
    },
    {
      title: 'Contract',
      detail: 'Embedded full-stack or frontend engineering with an existing product team.',
    },
    {
      title: 'Full-time',
      detail: 'Product engineering roles combining TypeScript interfaces with applied ML systems.',
    },
  ] as const, // [DRAFT]
  hasResumePdf: false,
  emailEnvKey: 'CONTACT_TO_EMAIL',
} as const;

export function getBuildMeta(): { year: number; updated: string } {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return { year, updated: `${year}-${month}` };
}
