import type { Project } from '../schemas';

export const lexIndonesiaLegalPlatform: Project = {
  slug: 'lexindonesia-legal-platform',
  title: 'LexIndonesia',
  year: 2026,
  client: 'Personal project',
  services: ['Design', 'Frontend', 'Backend'],
  type: 'product',
  summary:
    'Integrated Indonesian legal intelligence and regulatory compliance platform with indexed law search, Free/Pro RBAC, research workspace, and a Chrome Extension (MV3).',
  role: 'Sole developer — legal search frontend, RBAC catalog flows, local-persisted research workspace, and Manifest V3 Chrome Side Panel extension.',
  problem:
    'Legal practitioners and compliance teams cross-referencing Indonesian statutes often switch between disconnected portals without enactment-status context or side-by-side note taking.',
  solution:
    'Engineered a Vite and Tailwind CSS regulatory platform featuring multi-dimensional keyword-highlighted law search with enactment indicators, Free vs. Pro Role-Based Access Control across four catalog tracks (PRO Intelligence, SOLUSI Tech, INFO HUKUM, EVENT), a local-autosaving My Workspace notebook, and a companion Manifest V3 Chrome Extension using the Side Panel API.',
  outcome:
    'Shipped live web portal on Vercel alongside an installable MV3 companion extension supporting side-by-side statutory research and annotation export.',
  features: [
    'Indexed multi-dimensional law search engine with keyword highlighting and real-time enactment status indicators',
    'Role-Based Access Control (RBAC) supporting Free and Pro subscriber access tiers',
    'Four specialized legal ecosystem catalogs: PRO Intelligence, SOLUSI Tech, INFO HUKUM, and EVENT',
    'My Workspace legal research notebook with local autosave, annotations, and structured export tools',
    'Companion Chrome Extension (Manifest V3) built with the Side Panel API for side-by-side legal analysis',
  ],
  decisions: [
    {
      title: 'Manifest V3 Side Panel companion',
      rationale:
        'Used the Chrome Side Panel API instead of intrusive page overlays so researchers can inspect regulations alongside external court or ministry documents.',
    },
    {
      title: 'Local-first research notebook',
      rationale:
        'Persisted workspace highlights and citations in local storage with export support so research drafts remain intact across refreshes without account friction.',
    },
  ],
  stack: ['JavaScript', 'Vite', 'Tailwind CSS', 'Chrome Extension (MV3)', 'RegTech'],
  links: {
    live: 'https://lexindonesia.vercel.app',
    repo: 'https://github.com/suryapamungkas/lexindonesia-legal-platform',
  },
  media: {
    cover: {
      src: '/media/projects/lexindonesia-legal-platform/cover.webp',
      alt: 'LexIndonesia legal intelligence platform showing Indonesian statutory search bar, RBAC Free/Pro switcher, and My Workspace navigation.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 3,
};
