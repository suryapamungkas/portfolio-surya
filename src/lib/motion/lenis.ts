'use client';

import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface SmoothScrollController {
  lenis: Lenis;
  destroy: () => void;
}

/**
 * Attaches a single Lenis instance to GSAP's shared ticker per §7.2.
 * Dynamically imported by SmoothScroll only on capable fine-pointer desktop sessions.
 */
export function createSmoothScroll(): SmoothScrollController {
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
