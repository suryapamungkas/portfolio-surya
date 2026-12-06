'use client';

import { useMemo } from 'react';
import type { Project } from '@/content/schemas';
import {
  buildFilterChips,
  filterProjects,
  normalizeWorkFilter,
  type WorkFilterValue,
} from '@/lib/work/filter';
import { replaceUrlQueryParam, useUrlSearchString } from '@/lib/utils/url-search';
import { ProjectFilter } from './ProjectFilter';
import { ProjectRow } from './ProjectRow';

interface WorkDirectoryProps {
  projects: readonly Project[];
  coverAvailability: Record<string, boolean>;
}

/**
 * Interactive work directory syncing active filter with ?type= while preserving a single DOM list (R11)
 * and full server-rendered HTML visibility when JavaScript is disabled (M12 / S1).
 */
export function WorkDirectory({ projects, coverAvailability }: WorkDirectoryProps) {
  const search = useUrlSearchString();

  const chips = useMemo(() => buildFilterChips(projects), [projects]);
  const activeFilter = useMemo(() => {
    const params = new URLSearchParams(search);
    return normalizeWorkFilter(params.get('type'), chips);
  }, [search, chips]);

  const visibleSlugs = useMemo(
    () => new Set(filterProjects(projects, activeFilter).map((p) => p.slug)),
    [projects, activeFilter],
  );

  const handleChange = (next: WorkFilterValue) => {
    replaceUrlQueryParam('type', next === 'all' ? null : next);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProjectFilter chips={chips} value={activeFilter} onChange={handleChange} />
        <p className="font-mono text-xs text-text-dim tabular-nums" aria-live="polite">
          Showing {visibleSlugs.size} of {projects.length}
        </p>
      </div>

      <ul role="list" className="w-full">
        {projects.map((project, index) => (
          <ProjectRow
            key={project.slug}
            project={project}
            displayIndex={index}
            hidden={!visibleSlugs.has(project.slug)}
            hasRealCover={coverAvailability[project.slug] ?? false}
          />
        ))}
      </ul>
    </div>
  );
}
