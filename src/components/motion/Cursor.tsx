'use client';

import { useEffect, useRef } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from './MotionProvider';

type CursorMode = 'hidden' | 'project';

function resolveCursorMode(target: EventTarget | null): CursorMode {
  if (typeof document !== 'undefined' && document.querySelector('dialog[open]')) {
    return 'hidden';
  }
  if (!(target instanceof Element)) return 'hidden';

  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [data-cursor="none"], [disabled]',
    )
  ) {
    return 'hidden';
  }
  if (target.closest('[data-cursor="project"]')) {
    return 'project';
  }
  return 'hidden';
}

/**
 * Progressive-enhancement project cursor orb (A18, §7.7).
 * Stays completely hidden during normal browsing and appears strictly over project rows/cards
 * as a circular chartreuse "View" orb pairing tightly (0.18s) with the floating filmstrip
 * ProjectPreview (0.42s). Active on fine pointers in Tier A & B (!reduced); NEVER hides the OS cursor.
 */
export function Cursor() {
  const { tier, reduced } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);

  const isEnabled = tier !== 'C' && !reduced;

  useEffect(() => {
    if (!isEnabled) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const root = rootRef.current;
    const badge = badgeRef.current;
    if (!root || !badge) return;

    let cancelled = false;
    let ready = false;
    let lastPointer: { x: number; y: number; target: EventTarget | null } | null = null;
    let cleanupGsap: (() => void) | null = null;

    // Capture pointer movement that occurs while lazy GSAP is still loading.
    const onEarlyPointerMove = (e: PointerEvent) => {
      if (ready) return;
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      lastPointer = { x: e.clientX, y: e.clientY, target: e.target };
    };

    window.addEventListener('pointermove', onEarlyPointerMove, { passive: true });

    void loadGsap().then((gsap) => {
      if (cancelled || !rootRef.current || !badgeRef.current) return;
      ready = true;
      window.removeEventListener('pointermove', onEarlyPointerMove);

      gsap.set(root, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
      gsap.set(badge, { scale: 0.35, autoAlpha: 0 });

      let xTo = gsap.quickTo(root, 'x', { duration: 0.18, ease: 'power3.out' });
      let yTo = gsap.quickTo(root, 'y', { duration: 0.18, ease: 'power3.out' });

      let currentMode: CursorMode = 'hidden';
      root.dataset.cursorMode = currentMode;

      const applyMode = (next: CursorMode, clientX?: number, clientY?: number) => {
        if (next === currentMode) return;
        const wasHidden = currentMode === 'hidden';
        currentMode = next;
        root.dataset.cursorMode = next;

        if (next === 'hidden') {
          gsap.to(badge, {
            scale: 0.35,
            autoAlpha: 0,
            duration: MOTION_DURATIONS.micro,
            ease: MOTION_EASES.outQuad,
            overwrite: 'auto',
          });
          gsap.to(root, {
            autoAlpha: 0,
            duration: MOTION_DURATIONS.micro,
            ease: MOTION_EASES.outQuad,
            overwrite: 'auto',
          });
          return;
        }

        // Snap directly to cursor coordinates when entering project hover so the orb never flies in.
        if (wasHidden && typeof clientX === 'number' && typeof clientY === 'number') {
          gsap.set(root, { x: clientX, y: clientY });
          xTo = gsap.quickTo(root, 'x', { duration: 0.18, ease: 'power3.out' });
          yTo = gsap.quickTo(root, 'y', { duration: 0.18, ease: 'power3.out' });
        }

        gsap.to(root, {
          autoAlpha: 1,
          duration: MOTION_DURATIONS.micro,
          ease: MOTION_EASES.outQuad,
          overwrite: 'auto',
        });
        gsap.to(badge, {
          scale: 1,
          autoAlpha: 1,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outExpo,
          overwrite: 'auto',
        });
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
        const nextMode = resolveCursorMode(e.target);
        if (nextMode !== currentMode) {
          applyMode(nextMode, e.clientX, e.clientY);
        } else if (nextMode === 'project') {
          xTo(e.clientX);
          yTo(e.clientY);
        }
      };

      const onPointerLeaveWindow = () => {
        applyMode('hidden');
      };

      if (lastPointer) {
        const nextMode = resolveCursorMode(lastPointer.target);
        if (nextMode === 'project') {
          applyMode('project', lastPointer.x, lastPointer.y);
        }
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('mouseleave', onPointerLeaveWindow);

      cleanupGsap = () => {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('mouseleave', onPointerLeaveWindow);
        gsap.killTweensOf([root, badge]);
        delete root.dataset.cursorMode;
      };
    });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onEarlyPointerMove);
      cleanupGsap?.();
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-custom-cursor=""
      className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] hidden h-[78px] w-[78px] items-center justify-center opacity-0 md:flex"
    >
      <span
        ref={badgeRef}
        className="absolute inset-0 flex items-center justify-center rounded-full bg-accent font-sans text-xs font-medium tracking-[0.01em] text-accent-ink opacity-0 shadow-[0_14px_34px_rgb(0_0_0/0.28)]"
      >
        View
      </span>
    </div>
  );
}
