'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
import { useMotion } from '@/components/motion/MotionProvider';

export interface UseMagneticOptions {
  disabled?: boolean;
  outerStrength?: number;
  innerStrength?: number;
  maxOuterPx?: number;
  maxInnerPx?: number;
  activeDuration?: number;
  returnDuration?: number;
  returnElastic?: string;
  innerReturnElastic?: string;
}

export interface UseMagneticResult<
  THit extends HTMLElement = HTMLSpanElement,
  TOuter extends HTMLElement = HTMLSpanElement,
  TInner extends HTMLElement = HTMLSpanElement,
> {
  hitRef: RefObject<THit | null>;
  outerRef: RefObject<TOuter | null>;
  innerRef: RefObject<TInner | null>;
}

function clamp(value: number, limit: number): number {
  return value < -limit ? -limit : value > limit ? limit : value;
}

/**
 * Reusable double-layer magnetic gravity hook with elastic wobble snap-back.
 * Measures pointer offset against the static `hitRef` anchor so moving `outerRef`
 * never causes bounding-box feedback jitter. Enabled in both Tier A and Tier B on
 * fine pointers (`!reduced`); strictly disabled in Tier C and on touch devices.
 */
export function useMagnetic<
  THit extends HTMLElement = HTMLSpanElement,
  TOuter extends HTMLElement = HTMLSpanElement,
  TInner extends HTMLElement = HTMLSpanElement,
>({
  disabled = false,
  outerStrength = 0.32,
  innerStrength = 0.18,
  maxOuterPx = 28,
  maxInnerPx = 14,
  activeDuration = 0.32,
  returnDuration = 1.0,
  returnElastic = 'elastic.out(1, 0.32)',
  innerReturnElastic = 'elastic.out(1, 0.28)',
}: UseMagneticOptions = {}): UseMagneticResult<THit, TOuter, TInner> {
  const { tier, reduced } = useMotion();
  const hitRef = useRef<THit>(null);
  const outerRef = useRef<TOuter>(null);
  const innerRef = useRef<TInner>(null);

  useEffect(() => {
    if (tier === 'C' || reduced || disabled) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const hit = hitRef.current;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!hit || !outer) return;

    let cancelled = false;
    let cleanupListeners: (() => void) | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled || !hitRef.current || !outerRef.current) return;

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const rect = hit.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width * 0.5);
        const dy = e.clientY - (rect.top + rect.height * 0.5);

        gsap.to(outer, {
          x: clamp(dx * outerStrength, maxOuterPx),
          y: clamp(dy * outerStrength, maxOuterPx),
          duration: activeDuration,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        if (inner && innerStrength > 0) {
          gsap.to(inner, {
            x: clamp(dx * innerStrength, maxInnerPx),
            y: clamp(dy * innerStrength, maxInnerPx),
            duration: activeDuration * 0.9,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      };

      const reset = () => {
        gsap.to(outer, {
          x: 0,
          y: 0,
          duration: returnDuration,
          ease: returnElastic,
          overwrite: 'auto',
        });

        if (inner && innerStrength > 0) {
          gsap.to(inner, {
            x: 0,
            y: 0,
            duration: returnDuration * 1.12,
            ease: innerReturnElastic,
            overwrite: 'auto',
          });
        }
      };

      hit.addEventListener('pointermove', onPointerMove, { passive: true });
      hit.addEventListener('pointerleave', reset);
      hit.addEventListener('focusout', reset);

      cleanupListeners = () => {
        hit.removeEventListener('pointermove', onPointerMove);
        hit.removeEventListener('pointerleave', reset);
        hit.removeEventListener('focusout', reset);
        gsap.killTweensOf(outer);
        gsap.set(outer, { clearProps: 'transform' });
        if (inner) {
          gsap.killTweensOf(inner);
          gsap.set(inner, { clearProps: 'transform' });
        }
      };
    });

    return () => {
      cancelled = true;
      cleanupListeners?.();
    };
  }, [
    activeDuration,
    disabled,
    innerReturnElastic,
    innerStrength,
    maxInnerPx,
    maxOuterPx,
    outerStrength,
    reduced,
    returnDuration,
    returnElastic,
    tier,
  ]);

  return { hitRef, outerRef, innerRef };
}
