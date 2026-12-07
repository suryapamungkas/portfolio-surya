// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/trust-chain README.
import type { Project } from '../schemas';

const README_SOURCE = 'https://github.com/suryapamungkas/trust-chain/blob/main/README.md';

export const trustChain: Project = {
  slug: 'trust-chain',
  title: 'TrustChain UMKM',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Frontend', 'Backend'],
  type: 'product',
  summary:
    'Supply-chain traceability and herbal MSME marketplace combining Next.js 16, MySQL, ethers.js verification hashes, QRIS/crypto checkout, and AI anomaly analytics.',
  role: 'Sole developer — Next.js application, database schema, ethers.js wallet/hash flows, and verification UI.',
  problem:
    'Traditional Indonesian herbal MSMEs face difficulty proving raw-material provenance and protecting BPOM/Halal compliance records against tampering across fragmented supply chains.',
  solution:
    'Built a bilingual (ID/EN) Next.js 16 and MySQL platform providing QR-scannable batch provenance (/verify/[txHash]), multi-step QRIS and USDT checkout with AES-256-CBC encrypted wallet generation via ethers.js, JWT authentication, Zod v4 endpoint validation, and AI modules for certification anomaly flags, demand projection, and MSME credit scoring.',
  outcome:
    'Deployed prototype backed by Zod-validated endpoints, dual-currency IDR/USDT pricing, and a 43-test Vitest verification suite.',
  features: [
    'End-to-end decentralized export-import supply chain tracking with QR batch verification',
    'AI-assisted smart contract and certification anomaly checks for cross-border MSME trade',
    'Tamper-evident shipment validation and public /verify/[txHash] provenance lookup',
    'Dual-currency IDR/USDT checkout with AES-256-CBC encrypted wallet flows and Zod v4 validation',
  ],
  decisions: [
    {
      title: 'Public hash verification route',
      rationale:
        'Exposed /verify/[txHash] with QR scanning so buyers can inspect batch origin and compliance steps independently.',
    },
    {
      title: 'Strict Zod v4 validation with pool fallback',
      rationale:
        'Validated API payloads strictly at boundaries while structuring mysql2 connection pooling with graceful degradation.',
    },
  ],
  metrics: [
    {
      label: 'Vitest suite',
      value: '43 passed tests',
      source: README_SOURCE,
    },
  ],
  stack: [
    'Next.js 16',
    'React 19',
    'TypeScript',
    'MySQL',
    'ethers.js v6',
    'Zod v4',
    'Recharts',
    'Vitest',
  ],
  links: {
    live: 'https://trustchain-umkm.vercel.app',
    repo: 'https://github.com/suryapamungkas/trust-chain',
  },
  media: {
    cover: {
      src: '/media/projects/trust-chain/cover.webp',
      alt: 'TrustChain UMKM live web platform displaying blockchain supply-chain verification network graph and live MSME metrics.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 6,
};
