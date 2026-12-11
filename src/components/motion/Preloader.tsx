'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from './MotionProvider';

interface PreloaderProps {
  greetings: readonly string[];
}

/**
 * Nusantara Boot Sequence (S1, §7.5): cycles Indonesian regional greetings inside #boot
 * with an elastic curved bottom dome lift on exit, gated once per session, capped <= 2.4s.
 * Uses <span> elements only (zero headings — R4).
 */
export function Preloader({ greetings }: PreloaderProps) {
  const { tier, reduced } = useMotion();
  const [bootContainer, setBootContainer] = useState<HTMLElement | null>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const curveRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const dotTrackRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('boot')) {
      return;
    }

    if (tier === 'C' || reduced) {
      root.classList.remove('boot');
      try {
        window.sessionStorage.setItem('sp-booted', '1');
      } catch {
        // Ignore storage restrictions
      }
      return;
    }

    const el = document.getElementById('boot');
    if (!el) {
      root.classList.remove('boot');
      return;
    }

    queueMicrotask(() => {
      setBootContainer(el);
    });
  }, [tier, reduced]);

  useEffect(() => {
    if (!bootContainer) return;

    const root = document.documentElement;
    let cancelled = false;
    let greetingInterval: ReturnType<typeof setInterval> | null = null;
    let finishTimeout: ReturnType<typeof setTimeout> | null = null;
    let readyTimeout: ReturnType<typeof setTimeout> | null = null;
    let exitTween: { kill: () => void } | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled) return;

      const finishBoot = () => {
        if (cancelled) return;
        cancelled = true;
        if (greetingInterval) clearInterval(greetingInterval);
        if (finishTimeout) clearTimeout(finishTimeout);
        if (readyTimeout) clearTimeout(readyTimeout);

        try {
          window.sessionStorage.setItem('sp-booted', '1');
        } catch {
          // Ignore storage errors
        }

        const curtain = curtainRef.current;
        const curve = curveRef.current;

        const tl = gsap.timeline({
          onComplete: () => {
            root.classList.remove('boot');
            if (curtain) gsap.set(curtain, { clearProps: 'all' });
            if (curve) gsap.set(curve, { clearProps: 'all' });
            setBootContainer(null);
          },
        });
        exitTween = tl;

        if (dotTrackRef.current) {
          tl.to(
            dotTrackRef.current,
            {
              scaleX: 1,
              duration: 0.16,
              ease: MOTION_EASES.outQuad,
            },
            0,
          );
        }

        if (curtain) {
          if (tier === 'B') {
            tl.to(
              curtain,
              {
                autoAlpha: 0,
                duration: 0.32,
                ease: MOTION_EASES.outQuad,
              },
              0.08,
            );
          } else {
            tl.to(
              curtain,
              {
                yPercent: -116,
                duration: 0.62,
                ease: MOTION_EASES.inOutQuart,
              },
              0.08,
            );
            if (curve) {
              tl.to(
                curve,
                {
                  scaleY: 0.06,
                  duration: 0.58,
                  ease: MOTION_EASES.inOutQuart,
                },
                0.08,
              );
            }
          }
        }
      };

      if (curtainRef.current) {
        gsap.set(curtainRef.current, { yPercent: 0, autoAlpha: 1 });
      }
      if (curveRef.current) {
        gsap.set(curveRef.current, { scaleY: 1 });
      }

      if (dotTrackRef.current) {
        gsap.fromTo(
          dotTrackRef.current,
          { scaleX: 0.08, transformOrigin: '0% 50%' },
          {
            scaleX: 0.85,
            duration: tier === 'B' ? 0.65 : 1.15,
            ease: MOTION_EASES.outQuad,
          },
        );
      }

      const activeGreetings = tier === 'B' ? [greetings[0] ?? 'Halo'] : greetings;
      let idx = 0;
      if (wordRef.current && activeGreetings[0]) {
        wordRef.current.textContent = activeGreetings[0];
      }

      if (activeGreetings.length > 1) {
        greetingInterval = setInterval(() => {
          idx = (idx + 1) % activeGreetings.length;
          if (wordRef.current) {
            wordRef.current.textContent = activeGreetings[idx] ?? 'Halo';
          }
        }, 190);
      }

      const minMs =
        tier === 'B' ? MOTION_DURATIONS.bootTierB * 1000 : MOTION_DURATIONS.bootMin * 1000;
      const maxMs = MOTION_DURATIONS.bootMax * 1000;
      const startedAt = performance.now();

      finishTimeout = setTimeout(finishBoot, maxMs - 700);

      const readyPromise = document.fonts?.ready ?? Promise.resolve();
      void readyPromise.then(() => {
        if (cancelled) return;
        const elapsed = performance.now() - startedAt;
        const remaining = Math.max(0, minMs - elapsed);
        readyTimeout = setTimeout(finishBoot, remaining);
      });
    });

    return () => {
      cancelled = true;
      if (greetingInterval) clearInterval(greetingInterval);
      if (finishTimeout) clearTimeout(finishTimeout);
      if (readyTimeout) clearTimeout(readyTimeout);
      exitTween?.kill();
    };
  }, [bootContainer, greetings, tier]);

  if (!bootContainer) return null;

  return createPortal(
    <div
      ref={curtainRef}
      data-surface="dark"
      className="fixed inset-0 z-[var(--z-preloader)] flex flex-col justify-between bg-[var(--c-dark-bg)] px-[var(--gutter)] py-8 text-[var(--c-dark-text)] will-change-transform"
    >
      <div className="flex items-center justify-between font-mono text-xs tracking-[0.06em] text-[var(--c-dark-dim)] uppercase">
        <span>SP // QUIET SIGNAL</span>
        <span>SURABAYA · ID</span>
      </div>

      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-6 text-center">
        <span className="inline-flex items-center gap-4 font-sans text-4xl font-normal tracking-[-0.025em] text-[var(--c-dark-text)] sm:text-6xl">
          <span className="h-3 w-3 shrink-0 rounded-full bg-accent" />
          <span ref={wordRef}>{greetings[0] ?? 'Halo'}</span>
        </span>
        <span className="relative h-[2px] w-44 overflow-hidden rounded-full bg-white/15">
          <span ref={dotTrackRef} className="block h-full w-full bg-accent" />
        </span>
      </div>

      <div className="text-center font-mono text-xs tracking-[0.04em] text-[var(--c-dark-dim)]">
        initializing signal field…
      </div>

      {/* Curved elastic dome edge beneath curtain (compositor-only scaleY) */}
      <div
        ref={curveRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[99%] left-[-10%] h-[14vh] w-[120%] origin-top rounded-b-[50%] border-b-2 border-accent bg-[var(--c-dark-bg)]"
      />
    </div>,
    bootContainer,
  );
}
