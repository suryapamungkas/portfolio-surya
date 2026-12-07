// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/food-lens README.
import type { Project } from '../schemas';

const README_SOURCE = 'https://github.com/suryapamungkas/food-lens/blob/main/README.md';

export const foodLens: Project = {
  slug: 'food-lens',
  title: 'FoodLens',
  year: 2026,
  client: 'Personal project',
  services: ['AI/ML', 'Frontend'],
  type: 'experiment',
  summary:
    'Offline Flutter mobile application classifying 2,023 food categories on-device with quantized LiteRT (TensorFlow Lite) inference.',
  role: 'Sole developer — Flutter Material 3 UI, image preprocessing, LiteRT service, and unit/widget tests.',
  problem:
    'Sending food photos to remote vision APIs introduces network latency, recurring inference cost, and privacy issues when internet access is unavailable.',
  solution:
    'Bundled a quantized uint8 MobileNet AIY Food Classifier ([1, 224, 224, 3] tensor) via flutter_litert inside a Flutter Material 3 interface supporting camera capture, gallery selection, top-K confidence breakdowns, and non-food out-of-domain checks.',
  outcome:
    'Working cross-platform mobile prototype executing inference completely on-device with zero backend dependencies.',
  decisions: [
    {
      title: 'Quantized uint8 on-device model',
      rationale:
        'Shipped a 21 MB quantized TFLite model inside app assets so predictions run offline without API keys.',
    },
    {
      title: 'Top-K predictions with non-food guard',
      rationale:
        'Displayed ranked alternatives alongside background filtering rather than forcing a single high-confidence guess on non-food inputs.',
    },
  ],
  metrics: [
    {
      label: 'Food categories',
      value: '2,023 classes',
      source: README_SOURCE,
    },
    {
      label: 'On-device latency',
      value: '< 80 ms on smartphone NPUs/CPUs',
      source: README_SOURCE,
    },
  ],
  stack: ['Flutter', 'Dart', 'LiteRT (TensorFlow Lite)', 'MobileNet AIY', 'Material 3'],
  links: {
    repo: 'https://github.com/suryapamungkas/food-lens',
  },
  media: {
    cover: {
      src: '/media/projects/food-lens/cover.webp',
      alt: 'Abstract geometric artwork representing FoodLens: concentric classification rings framing a chartreuse focal point on a dark dot grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 12,
};
