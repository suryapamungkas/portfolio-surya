'use client';

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { gsap as GsapType } from 'gsap';
import { loadGsap, refreshScrollTriggerIfLoaded } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import {
  canStartTransition,
  createInitialTransitionState,
  formatDestinationLabel,
} from '@/lib/motion/transition-machine';
import { useMotion } from './MotionProvider';
import { useSmoothScroll } from './SmoothScroll';

export interface TransitionContextValue {
  navigate: (href: string, label?: string) => void;
  prefetch: (href: string) => void;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

/**
 * Orchestrates the "Signal Wipe" page transition (§7.4) with a 3s failsafe,
 * short popstate fade, destination <h1> focus hand-off, and polite aria-live announcement.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { tier, reduced } = useMotion();
  const { scrollTo } = useSmoothScroll();

  const layerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const gsapRef = useRef<typeof GsapType | null>(null);
  const machineRef = useRef(createInitialTransitionState());
  const prevPathnameRef = useRef(pathname);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeTweenRef = useRef<{ kill: () => void } | null>(null);

  const [announcement, setAnnouncement] = useState('');

  const clearFailsafe = useCallback(() => {
    if (failsafeTimerRef.current) {
      clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const focusAndAnnounceDestination = useCallback(() => {
    requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>('main h1');
      if (heading) {
        if (!heading.hasAttribute('tabindex')) {
          heading.setAttribute('tabindex', '-1');
        }
        heading.focus({ preventScroll: true });
      }
      const pageTitle = document.title || 'New page';
      setAnnouncement(`Navigated to ${pageTitle}`);
    });
  }, []);

  const resetOverlayImmediate = useCallback(() => {
    const layer = layerRef.current;
    if (!layer) return;
    if (gsapRef.current) {
      gsapRef.current.set(layer, {
        autoAlpha: 0,
        clipPath: 'inset(100% 0% 0% 0%)',
        pointerEvents: 'none',
      });
    } else {
      layer.style.opacity = '0';
      layer.style.visibility = 'hidden';
      layer.style.clipPath = 'inset(100% 0% 0% 0%)';
      layer.style.pointerEvents = 'none';
    }
  }, []);

  const runReveal = useCallback(() => {
    clearFailsafe();
    activeTweenRef.current?.kill();

    const layer = layerRef.current;
    const gsap = gsapRef.current;
    machineRef.current.phase = 'revealing';

    scrollTo(0, { immediate: true });
    if (tier !== 'C' && !reduced) {
      refreshScrollTriggerIfLoaded();
    }

    if (!layer || !gsap || tier === 'C' || reduced) {
      resetOverlayImmediate();
      machineRef.current = createInitialTransitionState();
      focusAndAnnounceDestination();
      return;
    }

    if (tier === 'B') {
      activeTweenRef.current = gsap.to(layer, {
        autoAlpha: 0,
        duration: MOTION_DURATIONS.fast,
        ease: MOTION_EASES.outQuad,
        onComplete: () => {
          resetOverlayImmediate();
          machineRef.current = createInitialTransitionState();
          focusAndAnnounceDestination();
        },
      });
      return;
    }

    activeTweenRef.current = gsap.to(layer, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: MOTION_DURATIONS.wipeReveal,
      ease: MOTION_EASES.inOutQuart,
      onComplete: () => {
        resetOverlayImmediate();
        machineRef.current = createInitialTransitionState();
        focusAndAnnounceDestination();
      },
    });
  }, [clearFailsafe, focusAndAnnounceDestination, reduced, resetOverlayImmediate, scrollTo, tier]);

  useLayoutEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (machineRef.current.phase === 'navigating' || machineRef.current.phase === 'covering') {
      runReveal();
      return;
    }

    if (tier !== 'C' && !reduced && gsapRef.current) {
      const main = document.getElementById('main');
      if (main) {
        gsapRef.current.fromTo(
          main,
          { opacity: 0.4 },
          {
            opacity: 1,
            duration: MOTION_DURATIONS.popstateFade,
            ease: MOTION_EASES.outQuad,
            clearProps: 'opacity',
          },
        );
      }
      refreshScrollTriggerIfLoaded();
    }
  }, [pathname, reduced, runReveal, tier]);

  useEffect(() => {
    resetOverlayImmediate();
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const warmGsap = () => {
      if (cancelled || gsapRef.current) return;
      void loadGsap().then((g) => {
        if (!cancelled) {
          gsapRef.current = g;
          resetOverlayImmediate();
        }
      });
    };

    if (tier !== 'C' && !reduced) {
      timer = setTimeout(warmGsap, 900);
    }

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      clearFailsafe();
      activeTweenRef.current?.kill();
    };
  }, [clearFailsafe, reduced, resetOverlayImmediate, tier]);

  const prefetch = useCallback(
    (href: string) => {
      if (!gsapRef.current && tier !== 'C' && !reduced) {
        void loadGsap().then((g) => {
          gsapRef.current = g;
        });
      }
      try {
        router.prefetch(href);
      } catch {
        // Ignore prefetch errors
      }
    },
    [reduced, router, tier],
  );

  const navigate = useCallback(
    (href: string, explicitLabel?: string) => {
      if (!canStartTransition(machineRef.current, pathname, href)) {
        return;
      }

      const formattedLabel = formatDestinationLabel(href, explicitLabel);
      if (labelRef.current) {
        labelRef.current.textContent = formattedLabel;
      }

      const gsap = gsapRef.current;

      // Tier C / reduced motion (or before async GSAP resolves): direct SPA transition + h1 focus
      if (tier === 'C' || reduced || !layerRef.current || !gsap) {
        machineRef.current = {
          phase: 'navigating',
          targetHref: href,
          label: formattedLabel,
        };
        clearFailsafe();
        failsafeTimerRef.current = setTimeout(() => {
          if (machineRef.current.phase !== 'idle') {
            runReveal();
          }
        }, MOTION_DURATIONS.transitionFailsafeMs);
        startTransition(() => {
          router.push(href);
        });
        return;
      }

      machineRef.current = {
        phase: 'covering',
        targetHref: href,
        label: formattedLabel,
      };

      clearFailsafe();
      failsafeTimerRef.current = setTimeout(() => {
        if (machineRef.current.phase !== 'idle') {
          runReveal();
        }
      }, MOTION_DURATIONS.transitionFailsafeMs);

      const layer = layerRef.current;
      activeTweenRef.current?.kill();

      if (tier === 'B') {
        gsap.set(layer, {
          clipPath: 'inset(0% 0% 0% 0%)',
          autoAlpha: 0,
          pointerEvents: 'auto',
        });
        activeTweenRef.current = gsap.to(layer, {
          autoAlpha: 1,
          duration: MOTION_DURATIONS.fast,
          ease: MOTION_EASES.outQuad,
          onComplete: () => {
            machineRef.current.phase = 'navigating';
            startTransition(() => {
              router.push(href);
            });
          },
        });
        return;
      }

      gsap.set(layer, {
        autoAlpha: 1,
        clipPath: 'inset(100% 0% 0% 0%)',
        pointerEvents: 'auto',
      });

      activeTweenRef.current = gsap.to(layer, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: MOTION_DURATIONS.wipeCover,
        ease: MOTION_EASES.inOutQuart,
        onComplete: () => {
          machineRef.current.phase = 'navigating';
          startTransition(() => {
            router.push(href);
          });
        },
      });
    },
    [clearFailsafe, pathname, reduced, router, runReveal, tier],
  );

  const value = useMemo<TransitionContextValue>(
    () => ({ navigate, prefetch }),
    [navigate, prefetch],
  );

  return (
    <TransitionContext.Provider value={value}>
      {children}

      <div
        id="signal-wipe-layer"
        ref={layerRef}
        aria-hidden="true"
        inert
        className="pointer-events-none fixed inset-0 z-[var(--z-transition)] flex items-center justify-center border-y-2 border-accent bg-bg opacity-0"
      >
        <div className="flex items-center gap-3 font-mono text-sm tracking-[0.06em] text-text uppercase">
          <span className="h-2 w-2 rounded-full bg-accent" />
          <span ref={labelRef}>&rarr; Loading</span>
        </div>
      </div>

      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>
    </TransitionContext.Provider>
  );
}

export function usePageTransition(): TransitionContextValue | null {
  return useContext(TransitionContext);
}
