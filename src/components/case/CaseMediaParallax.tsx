'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { loadGsap, loadScrollTrigger } from '@/lib/motion/gsap';
import { useMotion } from '@/components/motion/MotionProvider';

interface CaseMediaParallaxProps {
  children: ReactNode;
}

/**
 * Scrubbed compositor media parallax within ±5% (spec A11: <= 8%).
 * Adds will-change only while ScrollTrigger is active and turns off completely in Tier B/C.
 */
export function CaseMediaParallax({ children }: CaseMediaParallaxProps) {
  const { tier, reduced } = useMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    if (tier !== 'A' || reduced) {
      inner.style.transform = '';
      inner.style.willChange = 'auto';
      void loadGsap().then((gsap) => {
        if (innerRef.current) gsap.set(innerRef.current, { clearProps: 'all' });
      });
      return;
    }

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    void loadScrollTrigger().then(({ gsap }) => {
      if (cancelled || !containerRef.current || !innerRef.current) return;
      ctx = gsap.context(() => {
        gsap.set(inner, { scale: 1.12, yPercent: -5 });
        gsap.to(inner, {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            onToggle: (self) => {
              inner.style.willChange = self.isActive ? 'transform' : 'auto';
            },
          },
        });
      }, container);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduced, tier]);

  return (
    <div ref={containerRef} className="relative aspect-[16/10] w-full overflow-hidden">
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
}
