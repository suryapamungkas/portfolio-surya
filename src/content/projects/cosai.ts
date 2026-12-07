// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/cosai README.
import type { Project } from '../schemas';

export const cosai: Project = {
  slug: 'cosai',
  title: 'Cosai',
  year: 2026,
  client: 'Personal project',
  services: ['Frontend', 'Design'],
  type: 'product',
  summary:
    'B2B AI consulting web platform in Next.js 16 featuring an interactive 3-tab AI pipeline sandbox, ROI simulator, bento architecture, and UU PDP compliance toggle.',
  role: 'Sole developer — UI architecture, interactive sandbox simulations, ROI calculator, command palette, and motion engineering.',
  problem:
    'Prospective B2B buyers evaluating AI automation struggle to picture how OCR extraction, internal RAG, ERP approvals, compliance boundaries, and project economics fit together before a discovery call.',
  solution:
    'Built a bilingual (ID/EN) Next.js 16 and TypeScript interface featuring a 3-tab interactive pipeline simulation (OCR, cited RAG, ERP approval flow), cursor-tracked bento cards with animated SVG data beams, an interactive Jakarta Cloud vs on-premise UU PDP No. 27/2022 PII redaction toggle, a dynamic RAB/ROI calculator, and a Cmd+K command palette with Lenis smooth scroll.',
  outcome:
    'Deployed live B2B showcase supporting reduced-motion accessibility, interactive cost breakdown export, and discovery booking drawer.',
  decisions: [
    {
      title: 'CSS variable spotlight tracking',
      rationale:
        'Updated --mouse-x and --mouse-y CSS properties directly on pointer events to highlight bento borders without triggering React re-renders.',
    },
    {
      title: 'Interactive compliance and ROI sandboxes',
      rationale:
        'Replaced static marketing sections with inspectable simulations of PII masking and milestone payment schedules.',
    },
  ],
  stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS v4', 'Motion', 'Lenis'],
  links: {
    live: 'https://cosai-pm.vercel.app',
    repo: 'https://github.com/suryapamungkas/cosai',
  },
  media: {
    cover: {
      src: '/media/projects/cosai/cover.webp',
      alt: 'Abstract geometric artwork representing Cosai: asymmetrical bento grid compartments linked by a glowing chartreuse signal beam on a dark canvas.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 16,
};
