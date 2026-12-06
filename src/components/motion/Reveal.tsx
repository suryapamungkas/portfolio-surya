'use client';

import { useRef, type ReactNode } from 'react';
import { ensureGsapRegistered, gsap, SplitText, useGSAP } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { cn } from '@/lib/utils/cn';
import { useMotion } from './MotionProvider';

type RevealVariant = 'lines' | 'words' | 'scrub-words' | 'fade' | 'mask';

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  as?: 'div' | 'p' | 'span' | 'section';
}

/**
 * Progressive-enhancement text and media reveal wrapper (A02, A04, A05, A21).
 * Always visible in SSR when JS is disabled; runs SplitText only after document.fonts.ready
 * and reverts cleanly on unmount.
 */
export function Reveal({
  children,
  variant = 'fade',
  delay = 0,
  className,
  as = 'div',
}: RevealProps) {
  const containerRef = useRef<HTMLElement>(null);
  const { tier, reduced } = useMotion();

  useGSAP(
    () => {
      ensureGsapRegistered();
      const el = containerRef.current;
      if (!el) return;

      if (tier === 'C' || reduced) {
        el.dataset.revealed = 'true';
        gsap.set(el, { clearProps: 'all', opacity: 1, y: 0 });
        return;
      }

      if (variant === 'mask') {
        el.dataset.revealed = 'true';
        if (tier === 'B') {
          gsap.fromTo(
            el,
            { opacity: 0 },
            {
              opacity: 1,
              duration: MOTION_DURATIONS.base,
              delay,
              ease: MOTION_EASES.outQuad,
              scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            },
          );
          return;
        }
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: MOTION_DURATIONS.maskReveal,
            delay,
            ease: MOTION_EASES.outExpo,
            clearProps: 'clipPath',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
        return;
      }

      if (variant === 'fade' || tier === 'B') {
        gsap.fromTo(
          el,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: MOTION_DURATIONS.slow,
            delay,
            ease: MOTION_EASES.outExpo,
            onStart: () => {
              el.dataset.revealed = 'true';
            },
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          },
        );
        return;
      }

      let cancelled = false;
      let splitInstance: SplitText | null = null;
      let anim: gsap.core.Tween | null = null;

      const fontsReady = document.fonts?.ready ?? Promise.resolve();
      void fontsReady.then(() => {
        if (cancelled || !containerRef.current) return;
        const target = containerRef.current;
        target.dataset.revealed = 'true';
        gsap.set(target, { opacity: 1, y: 0 });

        if (variant === 'scrub-words') {
          splitInstance = SplitText.create(target, { type: 'words' });
          anim = gsap.fromTo(
            splitInstance.words,
            { opacity: 0.22 },
            {
              opacity: 1,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: target,
                start: 'top 82%',
                end: 'bottom 42%',
                scrub: 0.5,
              },
            },
          );
          return;
        }

        splitInstance = SplitText.create(target, {
          type: variant === 'words' ? 'words' : 'lines',
          mask: variant === 'lines' ? 'lines' : undefined,
          autoSplit: true,
        });

        const items = variant === 'words' ? splitInstance.words : splitInstance.lines;
        anim = gsap.fromTo(
          items,
          { yPercent: 108, opacity: variant === 'words' ? 0 : 1 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: variant === 'words' ? 0.03 : 0.08,
            duration: MOTION_DURATIONS.hero,
            delay,
            ease: MOTION_EASES.outExpo,
            scrollTrigger: { trigger: target, start: 'top 86%', once: true },
          },
        );
      });

      return () => {
        cancelled = true;
        anim?.kill();
        splitInstance?.revert();
      };
    },
    { scope: containerRef, dependencies: [tier, reduced, variant, delay], revertOnUpdate: true },
  );

  const Comp = as;

  return (
    <Comp ref={containerRef as never} data-reveal="" className={cn(className)}>
      {children}
    </Comp>
  );
}
