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
import { createSmoothScroll } from '@/lib/motion/lenis';
import { ensureGsapRegistered, ScrollTrigger } from '@/lib/motion/gsap';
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
 * Automatically disabled in Tier C and on touch/coarse pointer devices (§7.2).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const { tier, reduced } = useMotion();
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    ensureGsapRegistered();

    if (tier === 'C' || reduced) {
      return;
    }

    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const controller = createSmoothScroll();
    lenisRef.current = controller.lenis;

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 150);
    };

    window.addEventListener('resize', onResize, { passive: true });
    void document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      lenisRef.current = null;
      controller.destroy();
    };
  }, [tier, reduced]);

  // Refresh ScrollTrigger measurements when routes change
  useEffect(() => {
    ensureGsapRegistered();
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 60);
    return () => clearTimeout(timer);
  }, [pathname]);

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
