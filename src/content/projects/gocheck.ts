// [DRAFT] Paraphrased strictly from github.com/suryapamungkas/gocheck README.
import type { Project } from '../schemas';

export const gocheck: Project = {
  slug: 'gocheck',
  title: 'gocheck CLI',
  year: 2026,
  client: 'Personal project',
  services: ['Backend'],
  type: 'product',
  summary:
    'Concurrent broken link checker and scoped web crawler CLI built in Go using bounded worker pools, HEAD-to-GET fallback, and JSON CI reports.',
  role: 'Sole developer — CLI parser, bounded worker pool scheduler, deduplicated store, and table/JSON reporters.',
  problem:
    'Unbounded web link checkers exhaust file descriptors, overload target servers, or trigger false failures on endpoints that reject HTTP HEAD requests.',
  solution:
    'Engineered a concurrent Go CLI backed by a bounded worker pool, sync.RWMutex-protected URL deduplication (fragment stripping), smart HEAD requests with automatic GET fallback on 405/403/501 responses, retry backoff, recursive internal depth limits, optional asset checks, SIGINT/SIGTERM graceful shutdown, and JSON export for CI.',
  outcome:
    'Installable Go binary (go >= 1.21) with minimal dependencies — relying on Go standard library plus golang.org/x/net/html for DOM link parsing.',
  decisions: [
    {
      title: 'Bounded worker pool over unbounded goroutines',
      rationale:
        'Fixed worker concurrency keeps memory usage and open socket count predictable across deep crawls.',
    },
    {
      title: 'HEAD first with selective GET fallback',
      rationale:
        'Minimizes response body transfer while recovering automatically when servers return 405, 403, or 501.',
    },
  ],
  stack: ['Go', 'golang.org/x/net/html', 'Concurrency / Worker Pool', 'CLI'],
  links: {
    repo: 'https://github.com/suryapamungkas/gocheck',
  },
  media: {
    cover: {
      src: '/media/projects/gocheck/cover.webp',
      alt: 'Abstract geometric artwork representing gocheck CLI: parallel worker lanes routing nodes to a chartreuse verification pulse on a dark grid.',
      width: 1600,
      height: 1000,
    },
  },
  accent: '#c8ff4a',
  featured: false,
  order: 15,
};
