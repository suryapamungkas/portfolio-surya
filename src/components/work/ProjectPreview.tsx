'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Project } from '@/content/schemas';
import { loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from '@/components/motion/MotionProvider';

export interface ProjectPreviewState {
  project: Project;
  anchorEl: HTMLElement | null;
  source: 'pointer' | 'focus';
  pointer?: { x: number; y: number };
}

interface ProjectPreviewProps {
  projects: readonly Project[];
  active: ProjectPreviewState | null;
  coverAvailability: Record<string, boolean>;
}

const CARD_WIDTH = 396;
const CARD_HEIGHT = 296;

function clampPreviewCoords(rawX: number, rawY: number) {
  const maxX = Math.max(16, window.innerWidth - CARD_WIDTH - 20);
  const maxY = Math.max(24, window.innerHeight - CARD_HEIGHT - 24);
  return {
    x: Math.max(16, Math.min(maxX, rawX)),
    y: Math.max(24, Math.min(maxY, rawY)),
  };
}

/**
 * Shared floating vertical-filmstrip project preview modal (A07).
 * Slides vertically through project covers inside a dark studio frame while trailing
 * fine pointers with smooth inertia (0.42s), pairing with Cursor's tighter (0.18s) "View" orb.
 * Active in both Tier A and Tier B (!reduced) on desktop fine pointers; anchors beside
 * keyboard-focused rows; strictly disabled in Tier C and on touch screens.
 */
export function ProjectPreview({ projects, active, coverAvailability }: ProjectPreviewProps) {
  const { tier, reduced } = useMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const xToRef = useRef<((value: number) => void) | null>(null);
  const yToRef = useRef<((value: number) => void) | null>(null);
  const hasMovedRef = useRef(false);
  const wasActiveRef = useRef(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [lastIndex, setLastIndex] = useState(0);

  const isEnabled = tier !== 'C' && !reduced;

  const activeIdx = active ? projects.findIndex((p) => p.slug === active.project.slug) : -1;
  if (active && !hasInteracted) {
    setHasInteracted(true);
  }
  if (activeIdx >= 0 && activeIdx !== lastIndex) {
    setLastIndex(activeIdx);
  }
  const currentIndex = activeIdx >= 0 ? activeIdx : lastIndex;

  useEffect(() => {
    if (!isEnabled) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const card = cardRef.current;
    if (!card) return;

    let cancelled = false;
    let removePointer: (() => void) | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled || !cardRef.current) return;

      gsap.set(card, {
        autoAlpha: 0,
        scale: 0.15,
        transformOrigin: '50% 50%',
      });

      xToRef.current = gsap.quickTo(card, 'x', { duration: 0.42, ease: 'power3.out' });
      yToRef.current = gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' });

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const { x, y } = clampPreviewCoords(
          e.clientX - CARD_WIDTH * 0.5,
          e.clientY - CARD_HEIGHT * 0.5,
        );
        if (!hasMovedRef.current) {
          hasMovedRef.current = true;
          gsap.set(card, { x, y });
          xToRef.current = gsap.quickTo(card, 'x', { duration: 0.42, ease: 'power3.out' });
          yToRef.current = gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' });
          return;
        }
        xToRef.current?.(x);
        yToRef.current?.(y);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      removePointer = () => {
        window.removeEventListener('pointermove', onPointerMove);
        gsap.killTweensOf(card);
        xToRef.current = null;
        yToRef.current = null;
      };
    });

    return () => {
      cancelled = true;
      removePointer?.();
    };
  }, [isEnabled]);

  useEffect(() => {
    if (!isEnabled) return;
    const card = cardRef.current;
    if (!card) return;

    let cancelled = false;
    const wasActive = wasActiveRef.current;
    wasActiveRef.current = Boolean(active);

    void loadGsap().then((gsap) => {
      if (cancelled || !cardRef.current) return;

      if (!active) {
        gsap.to(card, {
          autoAlpha: 0,
          scale: 0.15,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outQuad,
          overwrite: 'auto',
        });
        return;
      }

      // Snap initial origin to the pointer or row before scaling open so the card never flies in from (0, 0).
      if (active.source === 'pointer' && active.pointer && (!wasActive || !hasMovedRef.current)) {
        const { x, y } = clampPreviewCoords(
          active.pointer.x - CARD_WIDTH * 0.5,
          active.pointer.y - CARD_HEIGHT * 0.5,
        );
        hasMovedRef.current = true;
        gsap.set(card, { x, y });
        xToRef.current = gsap.quickTo(card, 'x', { duration: 0.42, ease: 'power3.out' });
        yToRef.current = gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' });
      } else if (active.anchorEl && (active.source === 'focus' || !hasMovedRef.current)) {
        const rect = active.anchorEl.getBoundingClientRect();
        const { x: targetX, y: targetY } = clampPreviewCoords(
          active.source === 'focus'
            ? rect.right - CARD_WIDTH - 24
            : rect.left + rect.width * 0.5 - CARD_WIDTH * 0.5,
          rect.top + rect.height * 0.5 - CARD_HEIGHT * 0.5,
        );
        if (!wasActive) {
          gsap.set(card, { x: targetX, y: targetY });
          xToRef.current = gsap.quickTo(card, 'x', { duration: 0.42, ease: 'power3.out' });
          yToRef.current = gsap.quickTo(card, 'y', { duration: 0.42, ease: 'power3.out' });
        } else {
          xToRef.current?.(targetX);
          yToRef.current?.(targetY);
        }
      }

      gsap.to(card, {
        autoAlpha: 1,
        scale: 1,
        duration: MOTION_DURATIONS.base,
        ease: MOTION_EASES.outExpo,
        overwrite: 'auto',
      });
    });

    return () => {
      cancelled = true;
    };
  }, [active, isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      data-surface="dark"
      data-project-preview=""
      data-project-preview-active={active ? active.project.slug : ''}
      style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}
      className="pointer-events-none fixed top-0 left-0 z-[55] hidden overflow-hidden rounded-[var(--r-md)] border border-white/12 bg-[var(--c-dark-bg)] p-4 opacity-0 shadow-[0_28px_72px_rgb(0_0_0/0.4)] will-change-transform md:block"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[8px] bg-[#1b1e1f]">
        {hasInteracted ? (
          <div
            className="h-full w-full transition-transform duration-500 ease-[var(--ease-in-out-quart)] will-change-transform"
            style={{ transform: `translate3d(0, -${currentIndex * 100}%, 0)` }}
          >
            {projects.map((project) => {
              const hasCover = coverAvailability[project.slug] ?? false;
              return (
                <div key={project.slug} className="relative h-full w-full shrink-0">
                  {hasCover ? (
                    <Image
                      src={project.media.cover.src}
                      alt=""
                      width={project.media.cover.width}
                      height={project.media.cover.height}
                      sizes="364px"
                      loading="eager"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="signal-grid-bg flex h-full w-full flex-col justify-between p-5">
                      <span className="font-mono text-xs tracking-[0.06em] text-accent uppercase">
                        Case {String(project.order).padStart(2, '0')}
                      </span>
                      <span className="font-mono text-xs text-[var(--c-dark-dim)]">
                        {project.stack.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
