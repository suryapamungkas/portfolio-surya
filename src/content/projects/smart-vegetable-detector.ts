// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/smart-vegetable-detector README & API metadata.
import type { Project } from '../schemas';

export const smartVegetableDetector: Project = {
  slug: 'smart-vegetable-detector',
  title: 'Smart Vegetable Detector',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Frontend'],
  type: 'experiment',
  summary:
    'Offline-capable client-side AI Progressive Web App classifying vegetables in real time with TensorFlow.js and generating nutritional fun facts via Transformers.js.',
  role: 'Sole developer — MVP architecture, camera inference pipeline, on-device text generation, and Workbox PWA setup.',
  problem:
    'Cloud vision and LLM endpoints add network round-trips, API costs, and privacy exposure for quick camera-based food lookup in offline or low-connectivity settings.',
  solution:
    'Ran custom TensorFlow.js vision models on WebGPU/WebGL with a live FPS and confidence readout, paired with quantized ONNX LaMini-Flan-T5-77M via Transformers.js to generate persona-styled facts completely in the browser, backed by Workbox Service Worker caching.',
  outcome:
    'Deployed browser PWA operating privately offline after initial shell and model caching, structured under clean Model-View-Presenter separation.',
  features: [
    'Real-time client-side vegetable classification running TensorFlow.js in the browser',
    'On-device nutritional fun-fact generation powered by Transformers.js (LaMini-Flan-T5)',
    'Offline-capable Progressive Web App (PWA) backed by Workbox service workers',
    'WebGPU hardware-accelerated inference keeping camera frames private on the device',
  ],
  decisions: [
    {
      title: 'In-browser ONNX language generation',
      rationale:
        'Used quantized LaMini-Flan-T5-77M via Transformers.js instead of hosted LLM calls to preserve zero-cost offline behavior.',
    },
    {
      title: 'Workbox precaching',
      rationale:
        'Cached the application shell and model artifacts locally via Webpack Workbox so classification runs without active connectivity.',
    },
  ],
  stack: [
    'JavaScript',
    'TensorFlow.js',
    'Transformers.js',
    'ONNX Runtime Web',
    'WebGPU',
    'Workbox PWA',
    'Webpack 5',
  ],
  links: {
    live: 'https://smart-vegetable-detector.netlify.app',
    repo: 'https://github.com/suryapamungkas/smart-vegetable-detector',
  },
  media: {
    cover: {
      src: '/media/projects/smart-vegetable-detector/cover.webp',
      alt: 'Smart Vegetable Detector offline PWA interface showing live camera input, confidence meter, and on-device AI Fun Fact generator.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 9,
};
