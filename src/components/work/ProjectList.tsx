'use client';

import { useCallback, useState } from 'react';
import type { Project } from '@/content/schemas';
import { ProjectRow } from './ProjectRow';
import { ProjectPreview, type ProjectPreviewState } from './ProjectPreview';

interface ProjectListProps {
  projects: readonly Project[];
  coverAvailability?: Record<string, boolean>;
  hiddenSlugs?: ReadonlySet<string>;
}

/**
 * Single semantic list of project case studies (R11) with shared hover/focus filmstrip ProjectPreview (A07).
 */
export function ProjectList({ projects, coverAvailability = {}, hiddenSlugs }: ProjectListProps) {
  const [activePreview, setActivePreview] = useState<ProjectPreviewState | null>(null);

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

  return (
    <>
      <ul role="list" className="w-full">
        {projects.map((project, index) => (
          <ProjectRow
            key={project.slug}
            project={project}
            displayIndex={index}
            hasRealCover={coverAvailability[project.slug] ?? false}
            prioritizeMobileThumb={index === 0}
            hidden={hiddenSlugs ? hiddenSlugs.has(project.slug) : false}
            onInspect={handleInspect}
            onLeave={handleLeave}
          />
        ))}
      </ul>
      <ProjectPreview
        projects={projects}
        active={activePreview}
        coverAvailability={coverAvailability}
      />
    </>
  );
}
