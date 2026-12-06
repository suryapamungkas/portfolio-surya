'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { gsap as GsapType } from 'gsap';
import type { Project } from '@/content/schemas';
import { loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from '@/components/motion/MotionProvider';

export interface ProjectPreviewState {
  project: Project;
  anchorEl: HTMLElement | null;
  source: 'pointer' | 'focus';
}

interface ProjectPreviewProps {
  active: ProjectPreviewState | null;
  coverAvailability: Record<string, boolean>;
}

const CARD_WIDTH = 312;
const CARD_HEIGHT = 228;

/**
 * Single shared floating project preview card (A07).
 * Follows fine pointers via gsap.quickTo or anchors beside keyboard-focused rows in Tier A.
 * Disabled on coarse pointers and in Tier B/C.
 */
export function ProjectPreview({ active, coverAvailability }: ProjectPreviewProps) {
  const { tier, reduced } = useMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const mediaInnerRef = useRef<HTMLDivElement>(null);
  const gsapRef = useRef<typeof GsapType | null>(null);
  const xToRef = useRef<((value: number) => void) | null>(null);
  const yToRef = useRef<((value: number) => void) | null>(null);
  const [lastProject, setLastProject] = useState<Project | null>(active?.project ?? null);

  if (active?.project && active.project !== lastProject) {
    setLastProject(active.project);
  }
  const displayedProject = active?.project ?? lastProject;

  useEffect(() => {
    if (tier !== 'A' || reduced) return;
    const card = cardRef.current;
    if (!card) return;

    let cancelled = false;
    let removePointer: (() => void) | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled || !cardRef.current) return;
      gsapRef.current = gsap;

      gsap.set(card, {
        autoAlpha: 0,
        clipPath: 'inset(0% 0% 100% 0%)',
      });

      xToRef.current = gsap.quickTo(card, 'x', { duration: 0.32, ease: 'power3.out' });
      yToRef.current = gsap.quickTo(card, 'y', { duration: 0.32, ease: 'power3.out' });

      const clampCoords = (rawX: number, rawY: number) => {
        const maxX = Math.max(16, window.innerWidth - CARD_WIDTH - 20);
        const maxY = Math.max(76, window.innerHeight - CARD_HEIGHT - 20);
        return {
          x: Math.max(16, Math.min(maxX, rawX)),
          y: Math.max(76, Math.min(maxY, rawY)),
        };
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const { x, y } = clampCoords(e.clientX + 26, e.clientY - CARD_HEIGHT * 0.5);
        xToRef.current?.(x);
        yToRef.current?.(y);
      };

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      removePointer = () => {
        window.removeEventListener('pointermove', onPointerMove);
        gsap.killTweensOf(card);
      };
    });

    return () => {
      cancelled = true;
      removePointer?.();
    };
  }, [reduced, tier]);

  useEffect(() => {
    if (tier !== 'A' || reduced) return;
    const card = cardRef.current;
    const mediaInner = mediaInnerRef.current;
    if (!card) return;

    let cancelled = false;

    void loadGsap().then((gsap) => {
      if (cancelled || !cardRef.current) return;

      if (!active) {
        gsap.to(card, {
          autoAlpha: 0,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outQuad,
          overwrite: 'auto',
        });
        return;
      }

      if (active.source === 'focus' && active.anchorEl) {
        const rect = active.anchorEl.getBoundingClientRect();
        const targetX = Math.max(
          16,
          Math.min(window.innerWidth - CARD_WIDTH - 24, rect.right - CARD_WIDTH - 24),
        );
        const targetY = Math.max(
          80,
          Math.min(
            window.innerHeight - CARD_HEIGHT - 20,
            rect.top + rect.height * 0.5 - CARD_HEIGHT * 0.5,
          ),
        );
        xToRef.current?.(targetX);
        yToRef.current?.(targetY);
      }

      const revealCard = () => {
        if (cancelled) return;
        gsap.to(card, {
          autoAlpha: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: MOTION_DURATIONS.base,
          ease: MOTION_EASES.outExpo,
          overwrite: 'auto',
        });
        if (mediaInner) {
          gsap.fromTo(
            mediaInner,
            { scale: 1.08 },
            {
              scale: 1,
              duration: MOTION_DURATIONS.slow,
              ease: MOTION_EASES.outExpo,
              overwrite: 'auto',
            },
          );
        }
      };

      const hasCover = coverAvailability[active.project.slug] ?? false;

      if (hasCover && typeof window !== 'undefined') {
        const preloaderImg = new window.Image();
        preloaderImg.src = active.project.media.cover.src;
        if (typeof preloaderImg.decode === 'function') {
          void preloaderImg
            .decode()
            .catch(() => {})
            .finally(() => {
              if (!cancelled) revealCard();
            });
        } else {
          revealCard();
        }
      } else {
        revealCard();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [active, coverAvailability, reduced, tier]);

  if (tier !== 'A' || reduced) {
    return null;
  }

  const hasCover = displayedProject ? (coverAvailability[displayedProject.slug] ?? false) : false;

  return (
    <div
      ref={cardRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-header)] hidden w-[312px] overflow-hidden rounded-[var(--r-md)] border border-line bg-surface-1 opacity-0 shadow-2xl md:block"
    >
      {displayedProject ? (
        <div>
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-bg">
            <div ref={mediaInnerRef} className="h-full w-full">
              {hasCover ? (
                <Image
                  src={displayedProject.media.cover.src}
                  alt=""
                  width={displayedProject.media.cover.width}
                  height={displayedProject.media.cover.height}
                  sizes="312px"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="signal-grid-bg flex h-full w-full flex-col justify-between p-4">
                  <span className="font-mono text-[0.68rem] tracking-[0.04em] text-accent uppercase">
                    Case {String(displayedProject.order).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-xs text-text-dim">
                    {displayedProject.stack.slice(0, 3).join(' · ')}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-1 px-4 py-2.5 font-mono text-[0.72rem]">
            <span className="truncate text-text">{displayedProject.title}</span>
            <span className="shrink-0 text-accent tabular-nums">{displayedProject.year}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
