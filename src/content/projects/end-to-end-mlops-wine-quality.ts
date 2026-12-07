// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/end-to-end-mlops-wine-quality README.
import type { Project } from '../schemas';

export const endToEndMlopsWineQuality: Project = {
  slug: 'end-to-end-mlops-wine-quality',
  title: 'Wine Quality MLOps Pipeline',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Cloud'],
  type: 'research',
  summary:
    'Automated MLOps pipeline for Wine Quality classification with MLflow experiment tracking, GitHub Actions CI retraining, FastAPI serving, and Prometheus/Grafana monitoring.',
  role: 'Sole developer — preprocessing, MLflow tracking, CI workflow, inference API, and metrics exporter.',
  problem:
    'Training notebooks alone degrade once models need repeatable retraining, versioned experiment artifacts, API serving, and live latency and prediction telemetry.',
  solution:
    'Structured an end-to-end pipeline logging hyperparameters, accuracy, F1-score, and artifacts via MLflow; wired GitHub Actions with MLflow Projects for automated retraining on push; served predictions through FastAPI and Uvicorn; and exported request counts, latency buckets, and class distributions to Prometheus and Grafana.',
  outcome:
    'Complete MLOps reference workflow covering reproducible training, CI automation, inference traffic simulation, and observability dashboards.',
  decisions: [
    {
      title: 'MLflow Projects inside GitHub Actions',
      rationale:
        'Standardized training entry points so CI workflows reproduce exact runs and capture metrics consistently.',
    },
    {
      title: 'Custom FastAPI Prometheus exporter',
      rationale:
        'Exposed prediction request counters, latency histograms, and class-distribution gauges directly from the serving process.',
    },
  ],
  stack: [
    'Python',
    'Scikit-Learn',
    'MLflow',
    'GitHub Actions',
    'FastAPI',
    'Uvicorn',
    'Prometheus',
    'Grafana',
  ],
  links: {
    repo: 'https://github.com/suryapamungkas/end-to-end-mlops-wine-quality',
  },
  media: {
    cover: {
      src: '/media/projects/end-to-end-mlops-wine-quality/cover.webp',
      alt: 'Abstract geometric artwork representing Wine Quality MLOps Pipeline: looped pipeline nodes with a glowing chartreuse telemetry pulse on a dark grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 11,
};
