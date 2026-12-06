'use client';

import Lenis from 'lenis';
import { ensureGsapRegistered, gsap, ScrollTrigger } from './gsap';

export interface SmoothScrollController {
  lenis: Lenis;
  destroy: () => void;
}

/**
 * Attaches a single Lenis instance to GSAP's shared ticker per §7.2.
 */
export function createSmoothScroll(): SmoothScrollController {
  ensureGsapRegistered();

  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    anchors: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
