import type { Project } from '@/content/schemas';
import { ProjectRow } from './ProjectRow';

interface ProjectListProps {
  projects: readonly Project[];
  coverAvailability?: Record<string, boolean>;
  hiddenSlugs?: ReadonlySet<string>;
}

/**
 * Single semantic list of project case studies (R11).
 */
export function ProjectList({ projects, coverAvailability = {}, hiddenSlugs }: ProjectListProps) {
  return (
    <ul role="list" className="w-full">
      {projects.map((project, index) => (
        <ProjectRow
          key={project.slug}
          project={project}
          displayIndex={index}
          hasRealCover={coverAvailability[project.slug] ?? false}
          hidden={hiddenSlugs ? hiddenSlugs.has(project.slug) : false}
        />
      ))}
    </ul>
  );
}
