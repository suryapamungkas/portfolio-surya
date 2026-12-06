'use client';

import { useEffect, useRef, useState } from 'react';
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
  prioritizeMobileThumb?: boolean;
  onInspect?: (project: Project, anchorEl: HTMLElement | null, source: 'pointer' | 'focus') => void;
  onLeave?: () => void;
}

/**
 * Single semantic DOM row per project (R11). Mobile collapses to a stacked layout with a compact
 * inline thumbnail (§6.3); desktop triggers the shared floating ProjectPreview on hover/focus (A07).
 */
export function ProjectRow({
  project,
  displayIndex,
  hidden = false,
  hasRealCover = false,
  prioritizeMobileThumb = false,
  onInspect,
  onLeave,
}: ProjectRowProps) {
  const indexText = String(displayIndex + 1).padStart(2, '0');
  const thumbWrapRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(prioritizeMobileThumb);

  useEffect(() => {
    if (prioritizeMobileThumb || nearViewport || !hasRealCover || hidden) return;
    const el = thumbWrapRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasRealCover, hidden, nearViewport, prioritizeMobileThumb]);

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
        className="group grid grid-cols-1 gap-3.5 py-5 transition-colors hover:bg-surface-1/70 focus-visible:bg-surface-1/70 md:grid-cols-12 md:items-center md:gap-4 md:px-4 md:py-6"
      >
        <div className="flex items-center justify-between gap-3 md:col-span-5 md:justify-start md:gap-4">
          <div className="flex min-w-0 items-center gap-3 md:gap-4">
            <span className="font-mono text-xs text-text-dim tabular-nums">{indexText}</span>
            <span className="visually-hidden">Case study: </span>
            <span className="font-display text-2xl tracking-[-0.01em] text-text transition-colors group-hover:text-accent sm:text-3xl">
              {project.title}
            </span>
          </div>

          {/* Compact inline mobile thumbnail inside the single DOM node (§6.3) */}
          <div ref={thumbWrapRef} className="shrink-0 md:hidden">
            {hasRealCover && (prioritizeMobileThumb || nearViewport) ? (
              <div className="relative aspect-[16/10] w-20 overflow-hidden rounded-[var(--r-sm)] border border-line bg-surface-1">
                <Image
                  src={project.media.cover.src}
                  alt=""
                  width={project.media.cover.width}
                  height={project.media.cover.height}
                  sizes="80px"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="signal-grid-bg flex aspect-[16/10] w-20 items-center justify-end rounded-[var(--r-sm)] border border-line bg-surface-1 p-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
            )}
          </div>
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
      </TransitionLink>
    </li>
  );
}
