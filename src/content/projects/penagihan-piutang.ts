// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/penagihan-piutang README.
import type { Project } from '../schemas';

const README_SOURCE = 'https://github.com/suryapamungkas/penagihan-piutang/blob/main/README.md';

export const penagihanPiutang: Project = {
  slug: 'penagihan-piutang',
  title: 'Penagihan Piutang Agent',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Backend', 'Frontend'],
  type: 'product',
  summary:
    'Accounts receivable reminder agent in TypeScript with deterministic aging logic, PS-01–PS-12 pre-send checks, prompt-injection defense, and SQLite audit logs.',
  role: 'Sole developer — deterministic engine, agent workflows, and approval web dashboard.',
  problem:
    'Automated payment reminder agents risk sending duplicate messages, miscalculating overdue amounts across WIB/WITA/WIT time zones, leaking customer PII, or acting on prompt injection hidden in customer replies.',
  solution:
    'Separated deterministic arithmetic, timezone aging, 0–100 priority scoring, S0–S5+ escalation tiers, and hash verification from message drafting. Enforced an explicit owner approval queue (no auto-send mode), twelve pre-send gates (PS-01 to PS-12), a global emergency stop switch, prompt-injection pattern defense on replies, and append-only SQLite audit triggers.',
  outcome:
    'Working sandbox prototype built on native Node.js 24 TypeScript and node:sqlite with approval queue, bank mutation simulation, and daily/weekly DSO and CEI reporting.',
  decisions: [
    {
      title: 'Deterministic code over LLM math',
      rationale:
        'Kept balance calculation, holiday/Sunday send windows, idempotency, and priority scoring strictly in tested TypeScript functions rather than model prompts.',
    },
    {
      title: 'Explicit human-in-the-loop gate',
      rationale:
        'Routed every outbound reminder through a single send_message path requiring verified owner approval and content/snapshot hash checks.',
    },
  ],
  metrics: [
    {
      label: 'Automated test suite',
      value: '27 automated tests (T-01..T-22 + 19.2)',
      source: README_SOURCE,
    },
  ],
  stack: ['TypeScript', 'Node.js 24', 'node:sqlite', 'node:http', 'node:test'],
  links: {
    repo: 'https://github.com/suryapamungkas/penagihan-piutang',
  },
  media: {
    cover: {
      src: '/media/projects/penagihan-piutang/cover.webp',
      alt: 'Abstract geometric artwork representing Penagihan Piutang Agent: sequential ledger bars gated by a luminous chartreuse verification threshold on a dark grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 2,
};
