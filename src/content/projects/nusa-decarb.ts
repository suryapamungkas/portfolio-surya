import type { Project } from '../schemas';

export const nusaDecarb: Project = {
  slug: 'nusa-decarb',
  title: 'NusaDecarb',
  year: 2026,
  client: 'Personal project',
  services: ['Design', 'Frontend'],
  type: 'product',
  summary:
    'Green-Tech and ESG advisory platform supporting industrial decarbonization towards Indonesia Net Zero Emission 2060, Green Taxonomy 2.0, and IDX Carbon workflows.',
  role: 'Sole developer — frontend engineering, ESG advisory information architecture, and carbon-compliance visualization components.',
  problem:
    'Indonesian manufacturing enterprises preparing for Net Zero 2060 targets need clearer operational overviews linking energy efficiency audits, Green Taxonomy 2.0 classification, and IDX Carbon reporting.',
  solution:
    'Engineered a fast React 19, TypeScript, and Vite advisory web platform structuring industrial energy transition audits, Green Taxonomy 2.0 compliance guides, IDX Carbon credit trading pathways, and certified MRV emissions reporting sections with bilingual clarity.',
  outcome:
    'Deployed live Green-Tech showcase on Vercel presenting structured regulatory guidance and carbon transition case tracks.',
  features: [
    'Industrial energy transition and thermal efficiency auditing modules',
    'Indonesia Green Taxonomy 2.0 compliance reference and IDX Carbon integration pathways',
    'Structured carbon emissions tracking and certified MRV reporting overview',
    'High-contrast editorial green-tech interface built with React 19 and TypeScript',
  ],
  decisions: [
    {
      title: 'Policy-to-operation information hierarchy',
      rationale:
        'Grouped regulatory taxonomy references directly alongside thermal audit workflows so technical leads and ESG teams share one vocabulary.',
    },
    {
      title: 'Lightweight Vite + React 19 delivery',
      rationale:
        'Kept interactive sections modular with zero heavy charting bloat so advisory pages load rapidly on corporate networks.',
    },
  ],
  stack: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite'],
  links: {
    live: 'https://nusa-decarb.vercel.app',
    repo: 'https://github.com/suryapamungkas/nusa-decarb',
  },
  media: {
    cover: {
      src: '/media/projects/nusa-decarb/cover.webp',
      alt: 'NusaDecarb Green-Tech platform showing Indonesia Decarbonization Outlook 2026 hero and Green Taxonomy navigation.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 7,
};
