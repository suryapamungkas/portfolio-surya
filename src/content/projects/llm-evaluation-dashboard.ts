// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/llm-evaluation-dashboard README.
import type { Project } from '../schemas';

export const llmEvaluationDashboard: Project = {
  slug: 'llm-evaluation-dashboard',
  title: 'LLM Evaluation Dashboard',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Backend', 'Cloud'],
  type: 'research',
  summary:
    'Parallel LLM benchmarking and prompt A/B testing workbench with LLM-as-a-Judge scoring, ground-truth checks, and CSV evaluation logs.',
  role: 'Sole developer — FastAPI orchestration backend, SQLModel persistence, and Streamlit dashboard.',
  problem:
    'Comparing prompt variants and model providers manually makes it hard to track latency, token cost, and objective answer quality across correctness, relevance, and faithfulness.',
  solution:
    'Built a FastAPI orchestration service and Streamlit UI that executes parallel calls across GPT-4o, Gemini, Claude, and local models, grades responses with an LLM-as-a-Judge rubric plus optional ground-truth reference comparison, runs Prompt A vs Prompt B differential tests across three prompt framing strategies, and stores runs in SQLite via SQLModel with CSV export.',
  outcome:
    'Containerized evaluation workbench tracking latency, token counts, estimated USD cost, judge reasoning, and score trends over time.',
  decisions: [
    {
      title: 'Three-dimension judge rubric',
      rationale:
        'Scored correctness, relevance, and faithfulness separately with explicit judge reasoning rather than an opaque single number.',
    },
    {
      title: 'SQLModel + Docker packaging',
      rationale:
        'Stored every evaluation run locally in SQLite with reproducible Docker Compose orchestration and one-click CSV export.',
    },
  ],
  stack: [
    'Python',
    'FastAPI',
    'Streamlit',
    'SQLite',
    'SQLModel',
    'Plotly',
    'Docker',
    'OpenAI API',
    'Gemini API',
  ],
  links: {
    repo: 'https://github.com/suryapamungkas/llm-evaluation-dashboard',
  },
  media: {
    cover: {
      src: '/media/projects/llm-evaluation-dashboard/cover.webp',
      alt: 'Abstract geometric artwork representing LLM Evaluation Dashboard: parallel telemetry tracks converging on a chartreuse evaluation marker on a dark dot grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 10,
};
