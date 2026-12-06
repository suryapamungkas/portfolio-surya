// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/document-intelligence-pipeline README.
import type { Project } from '../schemas';

const README_SOURCE =
  'https://github.com/suryapamungkas/document-intelligence-pipeline/blob/main/README.md';

export const documentIntelligencePipeline: Project = {
  slug: 'document-intelligence-pipeline',
  title: 'Document Intelligence Pipeline',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Backend', 'Frontend'],
  type: 'research',
  summary:
    'Multimodal OCR, hybrid retrieval (BM25 + pgvector + cross-encoder reranking), grounded QA, and a human-in-the-loop review dashboard.',
  role: 'Sole developer — design, backend pipeline, and React dashboard.',
  problem:
    'Mixed operational documents such as receipts, invoices, regulations, contracts, tax forms, and financial reports require manual data entry and leave extracted answers without verifiable source provenance.',
  solution:
    'Built a dual-engine ingestion pipeline combining Docling for structured files and local ONNX RapidOCR for scanned receipts, followed by semantic and table chunking into PostgreSQL 16 with pgvector, reciprocal rank fusion across BM25 and dense retrieval, cross-encoder reranking, a LangGraph QA state machine with page-level provenance citations, and a human review triage queue.',
  outcome:
    'Working end-to-end prototype documented with a DocVQA evaluation harness (Hit@5, NDCG@10, Exact Match, F1, ANLS, TEDS) and retrieval ablation comparisons.',
  decisions: [
    {
      title: 'Dual-engine layout parsing',
      rationale:
        'Paired Docling for office/PDF layout structure with local ONNX RapidOCR so scanned receipts are processed without external OCR lock-in.',
    },
    {
      title: 'Hybrid RRF + human review queue',
      rationale:
        'Combined lexical BM25, pgvector similarity, and reranking alongside a low-confidence review gate so ambiguous extractions get operator verification.',
    },
  ],
  metrics: [
    {
      label: 'Automated unit suite',
      value: '166 unit tests',
      source: README_SOURCE,
    },
  ],
  stack: [
    'Python',
    'FastAPI',
    'PostgreSQL',
    'pgvector',
    'LangGraph',
    'Docling',
    'RapidOCR',
    'React',
    'TypeScript',
    'Tailwind CSS',
  ],
  links: {
    repo: 'https://github.com/suryapamungkas/document-intelligence-pipeline',
  },
  media: {
    cover: {
      src: '/media/projects/document-intelligence-pipeline/cover.webp',
      alt: 'Abstract geometric artwork representing Document Intelligence Pipeline: layered document planes crossed by a chartreuse signal scan line on a dark dot grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 1,
};
