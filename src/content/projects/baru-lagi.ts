import type { Project } from '../schemas';

export const baruLagi: Project = {
  slug: 'baru-lagi',
  title: 'BaruLagi',
  year: 2026,
  client: 'Personal project',
  services: ['Design', 'Frontend', 'Backend'],
  type: 'product',
  summary:
    'Certified refurbished electronics marketplace with multi-tier device grading, a 4-step trade-in valuation calculator, and Prisma + SQLite inventory schema.',
  role: 'Sole developer — UI architecture, interactive grading & trade-in flows, cart/checkout state, and Prisma ORM data model.',
  problem:
    'Buyers shopping for refurbished electronics rarely see transparent inspection criteria, battery health specs, or live price deltas between cosmetic grades before checkout.',
  solution:
    'Built a Next.js 16 and React 19 storefront backed by Prisma ORM and SQLite modeling hardware specs, 25-point inspection records, dynamic Fair/Good/Excellent grading tiers, an interactive 4-step trade-in quote calculator, and a slide-over cart supporting bank transfers, QRIS, and installment breakdowns.',
  outcome:
    'Deployed live commerce showcase on Vercel with real-time grade-to-price updates, smooth Lenis momentum scroll, and relational hardware warranty tracking.',
  features: [
    'Dynamic multi-tier grading system (Fair, Good, Excellent) with real-time price updates and 25-point hardware inspection verification',
    'Interactive 4-step Trade-In Valuation Calculator estimating instant trade-in quotes for used devices',
    'Slide-over cart drawer and multi-option checkout supporting automated bank transfers, instant QRIS, and 0% installments',
    'Relational database schema powered by Prisma ORM and SQLite modeling hardware specs, grading variants, battery health, and warranties',
    'High-contrast dark commerce interface paired with Lenis smooth momentum scrolling',
  ],
  decisions: [
    {
      title: 'Relational grading variants in Prisma',
      rationale:
        'Modeled cosmetic grades, battery capacity thresholds, and warranty tiers as normalized records so pricing updates stay consistent between catalog cards and checkout.',
    },
    {
      title: 'Guided 4-step trade-in valuation',
      rationale:
        'Separated device model, storage, cosmetic condition, and accessory checks into focused steps to keep mobile trade-in estimates clear and reversible.',
    },
  ],
  stack: [
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Tailwind CSS',
    'Prisma',
    'SQLite',
    'Lenis Scroll',
  ],
  links: {
    live: 'https://another-new-one.vercel.app',
    repo: 'https://github.com/suryapamungkas/baru-lagi',
  },
  media: {
    cover: {
      src: '/media/projects/baru-lagi/cover.webp',
      alt: 'BaruLagi refurbished electronics storefront showcasing a dark hero laptop, 25-point inspection highlights, and instant trade-in CTA.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 1,
};
