'use client';

import Image from 'next/image';
import type { Project } from '@/content/schemas';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { Icon } from '@/components/ui/Icon';
import { Tag } from '@/components/ui/Tag';

interface ProjectRowProps {
  project: Project;
  displayIndex: number;
  hidden?: boolean;
  hasRealCover?: boolean;
  onInspect?: (project: Project, anchorEl: HTMLElement | null, source: 'pointer' | 'focus') => void;
  onLeave?: () => void;
}

/**
 * Single semantic DOM row per project (R11). Mobile renders an inline preview via CSS;
 * desktop triggers the shared floating ProjectPreview on hover or keyboard focus.
 */
export function ProjectRow({
  project,
  displayIndex,
  hidden = false,
  hasRealCover = false,
  onInspect,
  onLeave,
}: ProjectRowProps) {
  const indexText = String(displayIndex + 1).padStart(2, '0');

  return (
    <li
      data-flip-id={`project-${project.slug}`}
      hidden={hidden}
      className="border-b border-line first:border-t"
    >
      <TransitionLink
        href={`/work/${project.slug}`}
        transitionLabel={`Case ${String(project.order).padStart(2, '0')}`}
        data-cursor="project"
        onMouseEnter={(e) => onInspect?.(project, e.currentTarget, 'pointer')}
        onMouseLeave={() => onLeave?.()}
        onFocus={(e) => onInspect?.(project, e.currentTarget, 'focus')}
        onBlur={() => onLeave?.()}
        className="group grid grid-cols-1 gap-4 py-6 transition-colors hover:bg-surface-1/70 focus-visible:bg-surface-1/70 md:grid-cols-12 md:items-center md:px-4"
      >
        <div className="flex items-center gap-4 md:col-span-5">
          <span className="font-mono text-xs text-text-dim tabular-nums">{indexText}</span>
          <span className="visually-hidden">Case study: </span>
          <span className="font-display text-2xl tracking-[-0.01em] text-text transition-colors group-hover:text-accent sm:text-3xl">
            {project.title}
          </span>
        </div>

        <div className="flex flex-wrap gap-2 md:col-span-4">
          {project.services.map((service) => (
            <Tag key={service}>{service}</Tag>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
          <span className="font-mono text-xs text-text-dim capitalize">{project.type}</span>
          <span className="font-mono text-xs text-text tabular-nums">{project.year}</span>
          <Icon
            name="arrow-up-right"
            size={18}
            className="text-text-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
          />
        </div>

        {/* Mobile / coarse fallback thumbnail inside the single DOM node */}
        <div className="mt-1 md:hidden">
          {hasRealCover ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--r-sm)] border border-line bg-surface-1">
              <Image
                src={project.media.cover.src}
                alt=""
                width={project.media.cover.width}
                height={project.media.cover.height}
                sizes="(max-width: 767px) 92vw, 320px"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="signal-grid-bg flex aspect-[16/10] w-full items-end justify-between rounded-[var(--r-sm)] border border-line bg-surface-1 p-3">
              <span className="font-mono text-[0.7rem] text-text-dim">
                {project.stack.slice(0, 3).join(' · ')}
              </span>
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            </div>
          )}
        </div>
      </TransitionLink>
    </li>
  );
}
