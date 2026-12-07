// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/relief-ledger README.
import type { Project } from '../schemas';

const README_SOURCE = 'https://github.com/suryapamungkas/relief-ledger/blob/main/README.md';

export const reliefLedger: Project = {
  slug: 'relief-ledger',
  title: 'ReliefLedger',
  year: 2026,
  client: 'Personal project',
  services: ['Backend', 'Frontend'],
  type: 'product',
  summary:
    'Sepolia testnet disaster-relief escrow prototype with milestone payouts, M-of-N verifier approvals, single-verifier veto, and pro-rata donor refunds. Not audited; no real funds.',
  role: 'Sole developer — Solidity 0.8.24 contracts, Foundry test suite, viem SQLite indexer, and React frontend.',
  problem:
    'Disaster-relief campaigns often place donor funds under unilateral platform custody with weak post-donation accountability or refund guarantees if delivery stalls.',
  solution:
    'Implemented a non-upgradeable Solidity 0.8.24 escrow contract (Testnet prototype; not audited; no real funds) paying only allowlisted vendors after M-of-N verifier consensus and a 24h–7d cooldown where any verifier can veto suspicious invoices, paired with three pull-based pro-rata USDC refund triggers, a chunked viem SQLite event indexer, IPFS evidence uploads, and a wagmi React client.',
  outcome:
    'Verified Sepolia testnet prototype covering fundraising finalization, milestone approvals, stall refunds, and off-chain indexing.',
  decisions: [
    {
      title: 'Zero admin sweep & unilateral veto',
      rationale:
        'Prevented contract admins from withdrawing escrowed donor funds while allowing any single verifier to halt questionable payouts during cooldown.',
    },
    {
      title: 'Chunked viem SQLite indexer + RPC fallback',
      rationale:
        'Cached contract events in an Express/SQLite indexer for fast queries while allowing direct on-chain RPC inspection when offline.',
    },
  ],
  metrics: [
    {
      label: 'Foundry contract test suite',
      value: '28 / 28 tests pass (21 unit, 3 fuzz, 4 invariant)',
      source: README_SOURCE,
    },
  ],
  stack: [
    'Solidity 0.8.24',
    'Foundry',
    'viem',
    'wagmi',
    'React 19',
    'TypeScript',
    'SQLite',
    'IPFS',
  ],
  links: {
    repo: 'https://github.com/suryapamungkas/relief-ledger',
  },
  media: {
    cover: {
      src: '/media/projects/relief-ledger/cover.webp',
      alt: 'Abstract geometric artwork representing ReliefLedger: sequential escrow blocks verified by a chartreuse threshold signal on a dark grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 13,
};
