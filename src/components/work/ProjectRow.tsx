'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Project } from '@/content/schemas';
import { cn } from '@/lib/utils/cn';
import { TransitionLink } from '@/components/motion/TransitionLink';
import { Icon } from '@/components/ui/Icon';

interface ProjectRowProps {
  project: Project;
  displayIndex: number;
  layoutMode?: 'list' | 'grid';
  hidden?: boolean;
  hasRealCover?: boolean;
  prioritizeMobileThumb?: boolean;
  onInspect?: (
    project: Project,
    anchorEl: HTMLElement | null,
    source: 'pointer' | 'focus',
    pointer?: { x: number; y: number },
  ) => void;
  onLeave?: () => void;
}

/**
 * Single semantic DOM item per project (R11) rendering cleanly in either editorial
 * List mode (with floating filmstrip preview on desktop) or 2-column Gallery Grid mode.
 */
export function ProjectRow({
  project,
  displayIndex,
  layoutMode = 'list',
  hidden = false,
  hasRealCover = false,
  prioritizeMobileThumb = false,
  onInspect,
  onLeave,
}: ProjectRowProps) {
  const indexText = String(displayIndex + 1).padStart(2, '0');
  const thumbWrapRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(prioritizeMobileThumb || layoutMode === 'grid');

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
      { rootMargin: '260px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasRealCover, hidden, nearViewport, prioritizeMobileThumb]);

  if (layoutMode === 'grid') {
    return (
      <li data-flip-id={`project-${project.slug}`} hidden={hidden} className="list-none">
        <TransitionLink
          href={`/work/${project.slug}`}
          transitionLabel={`Case ${String(project.order).padStart(2, '0')}`}
          data-cursor="project"
          className="group block outline-none"
        >
          <div className="overflow-hidden rounded-[var(--r-md)] bg-[#1b1e1f] p-5 transition-colors duration-300 group-hover:bg-[#141517] sm:p-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[#141517]">
              {hasRealCover ? (
                <Image
                  src={project.media.cover.src}
                  alt=""
                  width={project.media.cover.width}
                  height={project.media.cover.height}
                  sizes="(max-width: 768px) 92vw, 44vw"
                  className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                />
              ) : (
                <div className="signal-grid-bg flex h-full w-full flex-col justify-between p-5">
                  <span className="font-mono text-xs text-accent">Case {indexText}</span>
                  <span className="font-mono text-xs text-[var(--c-dark-dim)]">
                    {project.stack.slice(0, 3).join(' · ')}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 border-b border-line pb-4">
            <span className="visually-hidden">Case study: </span>
            <p className="font-sans text-2xl font-normal tracking-[-0.02em] text-text transition-colors group-hover:text-accent-text sm:text-[1.9rem]">
              {project.title}
            </p>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-4 text-sm text-text-dim">
            <span className="truncate">{project.services.slice(0, 2).join(' & ')}</span>
            <span className="shrink-0 font-mono text-xs tabular-nums">{project.year}</span>
          </div>
        </TransitionLink>
      </li>
    );
  }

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
        onMouseEnter={(e) =>
          onInspect?.(project, e.currentTarget, 'pointer', { x: e.clientX, y: e.clientY })
        }
        onMouseLeave={() => onLeave?.()}
        onFocus={(e) => onInspect?.(project, e.currentTarget, 'focus')}
        onBlur={() => onLeave?.()}
        className={cn(
          'group grid grid-cols-1 gap-4 py-7 transition-colors duration-300 md:grid-cols-12 md:items-center md:gap-6 md:px-6 md:py-10',
        )}
      >
        <div className="flex items-center justify-between gap-4 md:col-span-6 md:justify-start">
          <div className="flex min-w-0 items-baseline gap-4 transition-all duration-400 ease-[var(--ease-out-expo)] md:group-hover:-translate-x-3 md:group-hover:opacity-45">
            <span className="hidden font-mono text-xs text-text-dim tabular-nums sm:inline">
              {indexText}
            </span>
            <span className="visually-hidden">Case study: </span>
            <span className="font-sans text-[length:clamp(1.6rem,3vw,3rem)] font-normal leading-[1.1] tracking-[-0.025em] text-text">
              {project.title}
            </span>
          </div>

          {/* Compact inline mobile thumbnail inside the single DOM node (§6.3) */}
          <div ref={thumbWrapRef} className="shrink-0 md:hidden">
            {hasRealCover && (prioritizeMobileThumb || nearViewport) ? (
              <div className="relative aspect-[16/10] w-24 overflow-hidden rounded-[var(--r-sm)] border border-line bg-[#1b1e1f]">
                <Image
                  src={project.media.cover.src}
                  alt=""
                  width={project.media.cover.width}
                  height={project.media.cover.height}
                  sizes="96px"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : (
              <div
                aria-hidden="true"
                className="signal-grid-bg flex aspect-[16/10] w-24 items-center justify-end rounded-[var(--r-sm)] border border-line bg-[#1b1e1f] p-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
            )}
          </div>
        </div>

        <div className="text-sm text-text-dim transition-all duration-400 ease-[var(--ease-out-expo)] md:col-span-3 md:text-[0.95rem] md:group-hover:translate-x-2 md:group-hover:opacity-45">
          {project.services.slice(0, 2).join(' & ')}
        </div>

        <div className="flex items-center justify-between gap-4 transition-all duration-400 ease-[var(--ease-out-expo)] md:col-span-3 md:justify-end md:group-hover:translate-x-3 md:group-hover:opacity-45">
          <span className="font-mono text-xs text-text-dim capitalize">{project.type}</span>
          <span className="font-mono text-xs text-text tabular-nums">{project.year}</span>
          <Icon
            name="arrow-up-right"
            size={18}
            className="text-text-dim transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
          />
        </div>
      </TransitionLink>
    </li>
  );
}
