import { getSiteUrl } from '@/lib/utils/env';
import generatedMedia from './media.generated.json';

export interface AvailabilityConfig {
  status: 'open' | 'limited' | 'closed';
  updated: string;
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
  rel: string;
}

const mediaMap = generatedMedia as Record<
  string,
  { blurDataURL?: string; width?: number; height?: number }
>;

export const siteConfig = {
  name: 'Surya Pamungkas',
  fullName: 'Nur Hidayat Surya Pamungkas',
  nameVariants: ['Nur Hidayat Surya Pamungkas'],
  role: 'Full Stack Developer building AI-powered products',
  roleShort: 'Full Stack Developer & AI Engineer',
  heroStatement:
    'Building full-stack web products, applied artificial intelligence systems, and cloud-ready back-ends that solve real-world problems.',
  introStatement:
    'I am an Informatics student at UPN Veteran Jawa Timur designing and building full-stack web applications, applied AI workflows, and cloud back-ends across Next.js, TypeScript, Python, FastAPI, Laravel, and Go.',
  personalQuote: 'Using AI as a professional tool, not a replacement.',
  description:
    'Portfolio of Nur Hidayat Surya Pamungkas — Full Stack Developer & AI Engineer based in Surabaya. Selected builds, verified certifications, and interactive lab experiments.',
  url: getSiteUrl(),
  timezone: 'Asia/Jakarta',
  experienceStartYear: 2023,
  languages: ['Indonesian (Native)', 'English (Intermediate)'] as const,
  portrait: {
    src: '/media/portrait/surya-img.webp',
    alt: 'Monochrome portrait of Nur Hidayat Surya Pamungkas wearing a dark tailored suit and glasses',
    width: mediaMap.portrait?.width ?? 830,
    height: mediaMap.portrait?.height ?? 1000,
    blurDataURL: mediaMap.portrait?.blurDataURL,
  },
  availability: undefined as AvailabilityConfig | undefined,
  socials: [
    {
      label: 'GitHub',
      handle: '@suryapamungkas',
      href: 'https://github.com/suryapamungkas',
      rel: 'me noopener noreferrer',
    },
    {
      label: 'LinkedIn',
      handle: '/in/suryapamungkas',
      href: 'https://www.linkedin.com/in/suryapamungkas',
      rel: 'me noopener noreferrer',
    },
    {
      label: 'Instagram',
      handle: '@suryauii',
      href: 'https://www.instagram.com/suryauii',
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
  ] as const,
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
  ] as const,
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
  ] as const,
  hasResumePdf: true,
  emailEnvKey: 'CONTACT_TO_EMAIL',
} as const;

export function getBuildMeta(): { year: number; updated: string } {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  return { year, updated: `${year}-${month}` };
}
