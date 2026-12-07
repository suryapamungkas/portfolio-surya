import type { Project } from '../schemas';

export const traveloop: Project = {
  slug: 'traveloop',
  title: 'Traveloop',
  year: 2026,
  client: 'Personal project',
  services: ['Design', 'Frontend'],
  type: 'product',
  summary:
    'Collaborative travel planning web app synchronizing day-by-day itineraries with split-screen Leaflet maps, route duration optimization, and split-bill budgeting.',
  role: 'Sole developer — split-screen map & itinerary UI, multi-provider Leaflet map layer, route pacing calculator, and group budget tracker.',
  problem:
    'Group road trips usually fragment across spreadsheets, pinned map links, and separate expense trackers, making travel times and per-person budgets hard to reconcile.',
  solution:
    'Built a Next.js 16 and TypeScript travel planner pairing day-by-day stop cards directly with an interactive split-screen Leaflet map (supporting OpenStreetMap, Mapbox, and Google tiles), automatic travel duration and distance estimation, collaborator access controls, and real-time split-bill expense calculation.',
  outcome:
    'Deployed interactive trip planner on Vercel combining itinerary authoring, live route visualization, and collaborative cost tracking inside one synchronized viewport.',
  features: [
    'Responsive split-screen layout synchronizing day-by-day itineraries with interactive route maps',
    'Multi-provider map engine supporting Leaflet, OpenStreetMap, Google Maps, and Mapbox layers',
    'Smart Itinerary Builder with automatic travel duration and distance estimation between stops',
    'Integrated budget tracker and collaborative split-bill expense calculation',
    'Destination discovery catalog featuring curated attractions, reviews, and operating hours',
  ],
  decisions: [
    {
      title: 'Split-screen itinerary-to-map sync',
      rationale:
        'Kept stop cards and route polylines side by side so editing visit order immediately updates map markers and travel legs without modal context switches.',
    },
    {
      title: 'Tile-provider abstraction over Leaflet',
      rationale:
        'Abstracted basemap configuration behind Leaflet so open OpenStreetMap tiles work out of the box without mandatory paid map API keys.',
    },
  ],
  stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS', 'Leaflet'],
  links: {
    live: 'https://traveloop-trip.vercel.app',
    repo: 'https://github.com/suryapamungkas/traveloop',
  },
  media: {
    cover: {
      src: '/media/projects/traveloop/cover.webp',
      alt: 'Traveloop collaborative itinerary builder showing split-screen road-trip route pins, collaborator panel, and route suggestions.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: true,
  order: 5,
};
