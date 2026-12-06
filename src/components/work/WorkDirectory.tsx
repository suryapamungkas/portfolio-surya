'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Project } from '@/content/schemas';
import { ensureGsapRegistered, Flip, gsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import {
  buildFilterChips,
  filterProjects,
  normalizeWorkFilter,
  type WorkFilterValue,
} from '@/lib/work/filter';
import { replaceUrlQueryParam, useUrlSearchString } from '@/lib/utils/url-search';
import { useMotion } from '@/components/motion/MotionProvider';
import { ProjectFilter } from './ProjectFilter';
import { ProjectRow } from './ProjectRow';
import { ProjectPreview, type ProjectPreviewState } from './ProjectPreview';

interface WorkDirectoryProps {
  projects: readonly Project[];
  coverAvailability: Record<string, boolean>;
}

/**
 * Interactive work directory syncing active filter with ?type= while preserving a single DOM list (R11),
 * full server-rendered HTML visibility when JavaScript is disabled (M12 / S1),
 * GSAP Flip reflow on filter change (A09), and shared floating ProjectPreview (A07).
 */
export function WorkDirectory({ projects, coverAvailability }: WorkDirectoryProps) {
  const { tier, reduced } = useMotion();
  const search = useUrlSearchString();
  const listRef = useRef<HTMLUListElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const prevFilterRef = useRef<WorkFilterValue | null>(null);

  const [activePreview, setActivePreview] = useState<ProjectPreviewState | null>(null);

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
    if (next === activeFilter) return;
    setActivePreview(null);

    if (tier === 'A' && !reduced && listRef.current) {
      ensureGsapRegistered();
      const items = listRef.current.querySelectorAll<HTMLElement>('li[data-flip-id]');
      flipStateRef.current = Flip.getState(items);
    }

    replaceUrlQueryParam('type', next === 'all' ? null : next);
  };

  useLayoutEffect(() => {
    if (prevFilterRef.current === null) {
      prevFilterRef.current = activeFilter;
      return;
    }
    if (prevFilterRef.current === activeFilter) return;
    prevFilterRef.current = activeFilter;

    if (tier === 'C' || reduced || !listRef.current) {
      flipStateRef.current = null;
      return;
    }

    ensureGsapRegistered();

    if (tier === 'B') {
      flipStateRef.current = null;
      gsap.fromTo(
        listRef.current,
        { opacity: 0.4 },
        {
          opacity: 1,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outQuad,
          clearProps: 'opacity',
        },
      );
      return;
    }

    const state = flipStateRef.current;
    flipStateRef.current = null;

    if (state) {
      const targets = listRef.current.querySelectorAll<HTMLElement>('li[data-flip-id]');
      Flip.from(state, {
        targets,
        duration: MOTION_DURATIONS.flip,
        ease: MOTION_EASES.outExpo,
        scale: false,
        absolute: false,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION_DURATIONS.base,
              ease: MOTION_EASES.outExpo,
              clearProps: 'transform,opacity',
            },
          ),
      });
    }
  }, [activeFilter, reduced, tier]);

  const handleInspect = useCallback(
    (project: Project, anchorEl: HTMLElement | null, source: 'pointer' | 'focus') => {
      setActivePreview({ project, anchorEl, source });
    },
    [],
  );

  const handleLeave = useCallback(() => {
    setActivePreview(null);
  }, []);

  // Compute sequential visible index for displayed rows while keeping single DOM tree
  let visibleCounter = 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProjectFilter chips={chips} value={activeFilter} onChange={handleChange} />
        <p className="font-mono text-xs text-text-dim tabular-nums" aria-live="polite">
          Showing {visibleSlugs.size} of {projects.length}
        </p>
      </div>

      <ul ref={listRef} role="list" className="w-full">
        {projects.map((project) => {
          const isVisible = visibleSlugs.has(project.slug);
          const rowIndex = isVisible ? visibleCounter++ : project.order - 1;
          return (
            <ProjectRow
              key={project.slug}
              project={project}
              displayIndex={rowIndex}
              hidden={!isVisible}
              hasRealCover={coverAvailability[project.slug] ?? false}
              onInspect={handleInspect}
              onLeave={handleLeave}
            />
          );
        })}
      </ul>

      <ProjectPreview active={activePreview} coverAvailability={coverAvailability} />
    </div>
  );
}
