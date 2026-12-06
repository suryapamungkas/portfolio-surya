'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import type Lenis from 'lenis';
import { loadScrollTrigger, refreshScrollTriggerIfLoaded } from '@/lib/motion/gsap';
import { useMotion } from './MotionProvider';

export interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (target: number | string | HTMLElement, options?: { immediate?: boolean }) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  stop: () => {},
  start: () => {},
  scrollTo: (target, options) => {
    if (typeof window === 'undefined') return;
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' });
    }
  },
});

/**
 * Manages the single Lenis instance driven by GSAP's ticker on desktop fine-pointer devices.
 * Dynamically imports Lenis and ScrollTrigger after mount so critical initial JS stays lean (§9.2).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const { tier, reduced } = useMotion();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (tier === 'C' || reduced) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let cancelled = false;
    let destroyController: (() => void) | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let removeResize: (() => void) | null = null;

    void Promise.all([import('@/lib/motion/lenis'), loadScrollTrigger()]).then(
      ([lenisMod, { ScrollTrigger }]) => {
        if (cancelled) return;
        const controller = lenisMod.createSmoothScroll();
        lenisRef.current = controller.lenis;
        destroyController = controller.destroy;

        const onResize = () => {
          if (resizeTimer) clearTimeout(resizeTimer);
          resizeTimer = setTimeout(() => {
            ScrollTrigger.refresh();
          }, 150);
        };

        window.addEventListener('resize', onResize, { passive: true });
        removeResize = () => window.removeEventListener('resize', onResize);

        void document.fonts?.ready?.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });
      },
    );

    return () => {
      cancelled = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      removeResize?.();
      lenisRef.current = null;
      destroyController?.();
    };
  }, [tier, reduced]);

  useEffect(() => {
    if (tier === 'C' || reduced) return;
    const timer = setTimeout(() => {
      refreshScrollTriggerIfLoaded();
    }, 80);
    return () => clearTimeout(timer);
  }, [pathname, reduced, tier]);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: { immediate?: boolean }) => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: options?.immediate });
        return;
      }
      if (typeof window === 'undefined') return;
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' });
      } else if (typeof target === 'string') {
        document.querySelector(target)?.scrollIntoView({
          behavior: options?.immediate ? 'auto' : 'smooth',
        });
      } else {
        target.scrollIntoView({ behavior: options?.immediate ? 'auto' : 'smooth' });
      }
    },
    [],
  );

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ stop, start, scrollTo }),
    [stop, start, scrollTo],
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}
