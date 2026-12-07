// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/edu-snakes-ladders README.
import type { Project } from '../schemas';

const README_SOURCE = 'https://github.com/suryapamungkas/edu-snakes-ladders/blob/main/README.md';

export const eduSnakesLadders: Project = {
  slug: 'edu-snakes-ladders',
  title: 'Edu-Snakes & Ladders',
  year: 2026,
  client: 'Personal project',
  services: ['Frontend', 'Backend'],
  type: 'product',
  summary:
    'Gamified educational Snakes & Ladders web game with a 100-question multi-subject quiz engine, Canvas step interpolation, Web Audio SFX, and moderator CMS.',
  role: 'Sole developer — HTML5 Canvas game loop, Web Audio synthesizer, Express API, and SQLite question bank CMS.',
  problem:
    'Standard educational quizzes often lack engagement loops for younger learners, while digital board games rarely let educators customize question banks across subjects.',
  solution:
    'Combined a 2–4 local-player boustrophedon Snakes & Ladders board rendered on HTML5 Canvas with 3D-style dice animation, Web Audio SFX, 30-second snake/ladder quiz challenges across math, science, social studies, history, and language, and a moderator CRUD dashboard backed by Express and sql.js.',
  outcome:
    'Deployed responsive educational game supporting mobile/desktop viewports and local moderator question authoring.',
  decisions: [
    {
      title: 'Canvas step interpolation + Web Audio SFX',
      rationale:
        'Animated token movement tile-by-tile on Canvas paired with zero-asset Web Audio synthesis for immediate feedback.',
    },
    {
      title: 'sql.js embedded SQLite backend',
      rationale:
        'Used WebAssembly SQLite inside Express so moderators can manage the question bank without external database setup.',
    },
  ],
  metrics: [
    {
      label: 'Multi-subject quiz bank',
      value: '100 questions',
      source: README_SOURCE,
    },
  ],
  stack: ['React 18', 'Vite', 'HTML5 Canvas', 'Web Audio API', 'Node.js', 'Express', 'sql.js'],
  links: {
    live: 'https://edu-snakes-ladders.vercel.app',
    repo: 'https://github.com/suryapamungkas/edu-snakes-ladders',
  },
  media: {
    cover: {
      src: '/media/projects/edu-snakes-ladders/cover.webp',
      alt: 'Abstract geometric artwork representing Edu-Snakes & Ladders: boustrophedon board coordinates linked by a diagonal chartreuse jump vector on a dark grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 17,
};
