'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Flip as FlipType } from 'gsap/Flip';
import type { gsap as GsapType } from 'gsap';
import type { Project } from '@/content/schemas';
import { loadFlip, loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import {
  buildFilterChips,
  filterProjects,
  normalizeWorkFilter,
  type WorkFilterValue,
} from '@/lib/work/filter';
import { replaceUrlQueryParam, useUrlSearchString } from '@/lib/utils/url-search';
import { cn } from '@/lib/utils/cn';
import { Icon } from '@/components/ui/Icon';
import { useMotion } from '@/components/motion/MotionProvider';
import { ProjectFilter } from './ProjectFilter';
import { ProjectRow } from './ProjectRow';
import { ProjectPreview, type ProjectPreviewState } from './ProjectPreview';

interface WorkDirectoryProps {
  projects: readonly Project[];
  coverAvailability: Record<string, boolean>;
}

/**
 * Interactive work directory syncing active filter with ?type=, switching between
 * editorial List and 2-column Gallery Grid views via GSAP Flip while preserving a
 * single DOM list (R11) and full no-JS visibility (M12 / S1).
 */
export function WorkDirectory({ projects, coverAvailability }: WorkDirectoryProps) {
  const { tier, reduced } = useMotion();
  const search = useUrlSearchString();
  const listRef = useRef<HTMLUListElement>(null);
  const flipModuleRef = useRef<{ gsap: typeof GsapType; Flip: typeof FlipType } | null>(null);
  const flipStateRef = useRef<ReturnType<typeof FlipType.getState> | null>(null);
  const prevSnapshotRef = useRef<string | null>(null);

  const [layoutMode, setLayoutMode] = useState<'list' | 'grid'>('list');
  const [activePreview, setActivePreview] = useState<ProjectPreviewState | null>(null);

  useEffect(() => {
    if (tier !== 'A' || reduced) return;
    void loadFlip().then((bundle) => {
      flipModuleRef.current = bundle;
    });
  }, [reduced, tier]);

  const chips = useMemo(() => buildFilterChips(projects), [projects]);
  const activeFilter = useMemo(() => {
    const params = new URLSearchParams(search);
    return normalizeWorkFilter(params.get('type'), chips);
  }, [search, chips]);

  const visibleSlugs = useMemo(
    () => new Set(filterProjects(projects, activeFilter).map((p) => p.slug)),
    [projects, activeFilter],
  );

  const captureFlipState = () => {
    if (tier === 'A' && !reduced && listRef.current && flipModuleRef.current) {
      const items = listRef.current.querySelectorAll<HTMLElement>('li[data-flip-id]');
      flipStateRef.current = flipModuleRef.current.Flip.getState(items);
    }
  };

  const handleChange = (next: WorkFilterValue) => {
    if (next === activeFilter) return;
    setActivePreview(null);
    captureFlipState();
    replaceUrlQueryParam('type', next === 'all' ? null : next);
  };

  const handleLayoutChange = (next: 'list' | 'grid') => {
    if (next === layoutMode) return;
    setActivePreview(null);
    captureFlipState();
    setLayoutMode(next);
  };

  const snapshotKey = `${activeFilter}:${layoutMode}`;

  useLayoutEffect(() => {
    if (prevSnapshotRef.current === null) {
      prevSnapshotRef.current = snapshotKey;
      return;
    }
    if (prevSnapshotRef.current === snapshotKey) return;
    prevSnapshotRef.current = snapshotKey;

    if (tier === 'C' || reduced || !listRef.current) {
      flipStateRef.current = null;
      return;
    }

    if (tier === 'B') {
      flipStateRef.current = null;
      const targetList = listRef.current;
      void loadGsap().then((gsap) => {
        gsap.fromTo(
          targetList,
          { opacity: 0.45 },
          {
            opacity: 1,
            duration: MOTION_DURATIONS.fast,
            ease: MOTION_EASES.outQuad,
            clearProps: 'opacity',
          },
        );
      });
      return;
    }

    const state = flipStateRef.current;
    const bundle = flipModuleRef.current;
    flipStateRef.current = null;

    if (state && bundle) {
      const { gsap, Flip } = bundle;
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
  }, [reduced, snapshotKey, tier]);

  const handleInspect = useCallback(
    (
      project: Project,
      anchorEl: HTMLElement | null,
      source: 'pointer' | 'focus',
      pointer?: { x: number; y: number },
    ) => {
      setActivePreview({ project, anchorEl, source, pointer });
    },
    [],
  );

  const handleLeave = useCallback(() => {
    setActivePreview(null);
  }, []);

  let visibleCounter = 0;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ProjectFilter chips={chips} value={activeFilter} onChange={handleChange} />

        <div className="flex items-center gap-4">
          <p className="font-mono text-xs text-text-dim tabular-nums" aria-live="polite">
            Showing {visibleSlugs.size} of {projects.length}
          </p>

          <div
            role="group"
            aria-label="Toggle layout view"
            className="hidden items-center gap-2 md:flex"
          >
            <button
              type="button"
              aria-label="List view"
              aria-pressed={layoutMode === 'list'}
              onClick={() => handleLayoutChange('list')}
              className={cn(
                'liquid-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors',
                layoutMode === 'list'
                  ? 'border-[var(--c-dark-bg)] bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]'
                  : 'border-line bg-transparent text-text',
              )}
            >
              <Icon name="list" size={16} />
            </button>
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={layoutMode === 'grid'}
              onClick={() => handleLayoutChange('grid')}
              className={cn(
                'liquid-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors',
                layoutMode === 'grid'
                  ? 'border-[var(--c-dark-bg)] bg-[var(--c-dark-bg)] text-[var(--c-dark-text)]'
                  : 'border-line bg-transparent text-text',
              )}
            >
              <Icon name="grid" size={16} />
            </button>
          </div>
        </div>
      </div>

      {layoutMode === 'list' ? (
        <div
          aria-hidden="true"
          className="hidden grid-cols-12 gap-6 px-6 pb-2 font-mono text-[0.7rem] tracking-[0.12em] text-text-dim uppercase md:grid"
        >
          <span className="col-span-6">Project</span>
          <span className="col-span-3">Services</span>
          <span className="col-span-3 text-right">Type &middot; Year</span>
        </div>
      ) : null}

      <ul
        ref={listRef}
        role="list"
        className={cn(layoutMode === 'grid' ? 'grid gap-x-8 gap-y-14 md:grid-cols-2' : 'w-full')}
      >
        {projects.map((project) => {
          const isVisible = visibleSlugs.has(project.slug);
          const rowIndex = isVisible ? visibleCounter++ : project.order - 1;
          return (
            <ProjectRow
              key={project.slug}
              project={project}
              displayIndex={rowIndex}
              layoutMode={layoutMode}
              hidden={!isVisible}
              hasRealCover={coverAvailability[project.slug] ?? false}
              prioritizeMobileThumb={isVisible && rowIndex === 0}
              onInspect={handleInspect}
              onLeave={handleLeave}
            />
          );
        })}
      </ul>

      <ProjectPreview
        projects={projects}
        active={layoutMode === 'list' ? activePreview : null}
        coverAvailability={coverAvailability}
      />
    </div>
  );
}
