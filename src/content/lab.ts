import { LabItemSchema, type LabItem } from './schemas';

const rawLabItems: LabItem[] = [
  {
    id: 'decision-boundary',
    code: 'LAB-01',
    title: 'Decision Boundary Playground',
    summary:
      'Interactive k-NN classifier running in your browser. Place points across two or three classes and watch decision regions update in real time.',
    demonstrates:
      'Demonstrates weighted k-nearest-neighbor classification (k = 5) evaluated across a discrete canvas grid with zero network calls.',
    controlsHint:
      'Click on the canvas to place points, or focus the grid and use Arrow keys + 1/2/3 + Enter.',
  },
  {
    id: 'signal-tuner',
    code: 'LAB-02',
    title: 'Signal Field Tuner',
    summary:
      'Live shader controls for the WebGL2 Signal Field used in the hero — density, noise scale, pointer ripple force, and pulse speed.',
    demonstrates:
      'Demonstrates uniform-driven GLSL fragment rendering with bounded GPU frame budgets and reproducible configuration export.',
    controlsHint:
      'Adjust sliders to inspect shader parameters live, then copy the JSON configuration.',
  },
];

export const labItems: LabItem[] = rawLabItems.map((item) => LabItemSchema.parse(item));
