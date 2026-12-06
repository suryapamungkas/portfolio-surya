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
 * gated once per session, driven by real document.fonts.ready readiness, capped <= 2.4s.
 * Uses <span> elements only (never headings — R4).
 */
export function Preloader({ greetings }: PreloaderProps) {
  const { tier, reduced } = useMotion();
  const [bootContainer, setBootContainer] = useState<HTMLElement | null>(null);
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

    // Defer portal mount via microtask to avoid synchronous setState in effect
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
    let exitTween: { kill: () => void } | null = null;

    void loadGsap().then((gsap) => {
      if (cancelled) return;

      const finishBoot = () => {
        if (cancelled) return;
        cancelled = true;
        if (greetingInterval) clearInterval(greetingInterval);
        if (finishTimeout) clearTimeout(finishTimeout);

        try {
          window.sessionStorage.setItem('sp-booted', '1');
        } catch {
          // Ignore storage errors
        }

        const tl = gsap.timeline({
          onComplete: () => {
            root.classList.remove('boot');
            gsap.set(bootContainer, { clearProps: 'all' });
            setBootContainer(null);
          },
        });
        exitTween = tl;

        if (dotTrackRef.current) {
          tl.to(
            dotTrackRef.current,
            {
              scaleX: 1,
              duration: 0.18,
              ease: MOTION_EASES.outQuad,
            },
            0,
          );
        }

        tl.to(
          bootContainer,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: tier === 'B' ? 0.35 : 0.55,
            ease: MOTION_EASES.inOutQuart,
          },
          0.1,
        );
      };

      gsap.set(bootContainer, {
        clipPath: 'inset(0% 0% 0% 0%)',
      });

      if (dotTrackRef.current) {
        gsap.fromTo(
          dotTrackRef.current,
          { scaleX: 0.08, transformOrigin: '0% 50%' },
          {
            scaleX: 0.85,
            duration: tier === 'B' ? 0.7 : 1.3,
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
        }, 210);
      }

      const minMs =
        tier === 'B' ? MOTION_DURATIONS.bootTierB * 1000 : MOTION_DURATIONS.bootMin * 1000;
      const maxMs = MOTION_DURATIONS.bootMax * 1000;
      const startedAt = performance.now();

      finishTimeout = setTimeout(finishBoot, maxMs - 550);

      const readyPromise = document.fonts?.ready ?? Promise.resolve();
      void readyPromise.then(() => {
        if (cancelled) return;
        const elapsed = performance.now() - startedAt;
        const remaining = Math.max(0, minMs - elapsed);
        setTimeout(finishBoot, remaining);
      });
    });

    return () => {
      cancelled = true;
      if (greetingInterval) clearInterval(greetingInterval);
      if (finishTimeout) clearTimeout(finishTimeout);
      exitTween?.kill();
    };
  }, [bootContainer, greetings, tier]);

  if (!bootContainer) return null;

  return createPortal(
    <div className="fixed inset-0 z-[var(--z-preloader)] flex flex-col justify-between border-b-2 border-accent bg-bg px-[var(--gutter)] py-8">
      <div className="flex items-center justify-between font-mono text-xs tracking-[0.06em] text-text-dim uppercase">
        <span>SP // QUIET SIGNAL</span>
        <span>NUSANTARA BOOT</span>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6 text-center">
        <span className="inline-flex items-center gap-3 font-display text-5xl tracking-[-0.02em] text-text sm:text-6xl">
          <span className="h-3 w-3 rounded-full bg-accent" />
          <span ref={wordRef}>{greetings[0] ?? 'Halo'}</span>
        </span>
        <span className="relative h-[2px] w-48 overflow-hidden rounded-full bg-line">
          <span ref={dotTrackRef} className="block h-full w-full bg-accent" />
        </span>
      </div>

      <div className="font-mono text-xs tracking-[0.04em] text-text-dim">booting portfolio…</div>
    </div>,
    bootContainer,
  );
}
