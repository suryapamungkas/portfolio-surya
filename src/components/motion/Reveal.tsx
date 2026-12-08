'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap, loadScrollTrigger, loadSplitText } from '@/lib/motion/gsap';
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
 * Always visible in SSR when JS is disabled; dynamically loads GSAP plugins
 * after hydration/fonts-ready and reverts cleanly via gsap.context on unmount.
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

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (tier === 'C' || reduced) {
      el.dataset.revealed = 'true';
      el.style.opacity = '';
      el.style.transform = '';
      void loadGsap().then((gsap) => {
        if (containerRef.current) {
          gsap.set(containerRef.current, { clearProps: 'all', opacity: 1, y: 0 });
        }
      });
      return;
    }

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let splitRevert: (() => void) | null = null;
    let observer: IntersectionObserver | null = null;

    const run = async () => {
      if (variant === 'scrub-words') {
        await new Promise<void>((resolve) => {
          observer = new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) {
                observer?.disconnect();
                observer = null;
                resolve();
              }
            },
            { rootMargin: '600px 0px' },
          );
          observer.observe(el);
        });
      }
      if (cancelled || !containerRef.current) return;

      const { gsap } = await loadScrollTrigger();
      if (cancelled || !containerRef.current) return;
      const target = containerRef.current;

      if (variant === 'mask') {
        target.dataset.revealed = 'true';
        ctx = gsap.context(() => {
          if (tier === 'B') {
            gsap.fromTo(
              target,
              { opacity: 0 },
              {
                opacity: 1,
                duration: MOTION_DURATIONS.base,
                delay,
                ease: MOTION_EASES.outQuad,
                scrollTrigger: { trigger: target, start: 'top 88%', once: true },
              },
            );
            return;
          }
          gsap.fromTo(
            target,
            { clipPath: 'inset(0% 0% 100% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: MOTION_DURATIONS.maskReveal,
              delay,
              ease: MOTION_EASES.outExpo,
              clearProps: 'clipPath',
              scrollTrigger: { trigger: target, start: 'top 88%', once: true },
            },
          );
        }, target);
        return;
      }

      if (variant === 'fade' || tier === 'B') {
        ctx = gsap.context(() => {
          gsap.fromTo(
            target,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: MOTION_DURATIONS.slow,
              delay,
              ease: MOTION_EASES.outExpo,
              onStart: () => {
                target.dataset.revealed = 'true';
              },
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: target, start: 'top 86%', once: true },
            },
          );
        }, target);
        return;
      }

      const [{ SplitText }] = await Promise.all([
        loadSplitText(),
        document.fonts?.ready ?? Promise.resolve(),
      ]);
      if (cancelled || !containerRef.current) return;

      target.dataset.revealed = 'true';
      gsap.set(target, { opacity: 1, y: 0 });

      ctx = gsap.context(() => {
        if (variant === 'scrub-words') {
          const split = SplitText.create(target, { type: 'words', aria: 'none' });
          splitRevert = () => split.revert();
          gsap.fromTo(
            split.words,
            { opacity: 0.62 },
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

        const split = SplitText.create(target, {
          type: variant === 'words' ? 'words' : 'lines',
          mask: variant === 'lines' ? 'lines' : undefined,
          aria: 'none',
          autoSplit: true,
        });
        splitRevert = () => split.revert();

        const items = variant === 'words' ? split.words : split.lines;
        gsap.fromTo(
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
      }, target);
    };

    void run();

    return () => {
      cancelled = true;
      observer?.disconnect();
      ctx?.revert();
      splitRevert?.();
    };
  }, [delay, reduced, tier, variant]);

  const Comp = as;

  return (
    <Comp ref={containerRef as never} data-reveal="" className={cn(className)}>
      {children}
    </Comp>
  );
}
