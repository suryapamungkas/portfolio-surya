import type { Project } from '../schemas';

export const adidasPureConcept: Project = {
  slug: 'adidas-pure-concept',
  title: 'Adidas Pure Concept',
  year: 2026,
  client: 'Personal concept',
  services: ['Design', 'Frontend'],
  type: 'experiment',
  summary:
    'Interactive Apple-inspired footwear e-commerce concept featuring bento product staging, exploded material layers, light/dark parity, and accessible shopping drawers.',
  role: 'Sole developer — interaction design, mega-menu navigation, exploded silhouette layer view, and WCAG-compliant cart drawer.',
  problem:
    'Footwear e-commerce layouts frequently bury cushioning and upper-material engineering behind static carousels and inconsistent keyboard navigation.',
  solution:
    'Created a Next.js 16, React 19, and TypeScript footwear concept with a zero-delay sticky mega menu, editorial bento grid cards, an interactive exploded material breakdown (Primeknit, BOOST, Continental outsole), persistent light/dark mode parity, and keyboard-accessible size selectors and shopping drawers.',
  outcome:
    'Published live concept storefront on Vercel demonstrating responsive product staging, tactile motion choreography, and keyboard-navigable commerce controls.',
  features: [
    'Sticky navigation header with zero-delay interactive mega menu dropdowns',
    'Hero staging and dynamic bento grid showcase for flagship footwear silhouettes',
    'Interactive exploded layer view detailing shoe engineering (Primeknit, BOOST, Continental)',
    'Consistent light and dark theme parity with persistent local state',
    'Accessible shopping drawers, size selectors, and full keyboard navigation',
  ],
  decisions: [
    {
      title: 'Exploded material breakdown over static galleries',
      rationale:
        'Highlighted outsole, midsole, and knit upper anatomy interactively so shoppers understand material differences at a glance.',
    },
    {
      title: 'Dual-theme token parity',
      rationale:
        'Engineered both bright gallery and dark presentation modes with checked text contrast across product cards and drawer dialogs.',
    },
  ],
  stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  links: {
    live: 'https://adidas-pure-concept.vercel.app',
    repo: 'https://github.com/suryapamungkas/adidas-pure-concept',
  },
  media: {
    cover: {
      src: '/media/projects/adidas-pure-concept/cover.webp',
      alt: 'Adidas Pure Concept storefront showcasing Ultraboost Light and Gazelle Indoor bento product cards.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 8,
};
