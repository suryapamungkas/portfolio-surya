'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { loadScrollTrigger } from '@/lib/motion/gsap';
import { useMotion } from './MotionProvider';

/**
 * Giant kinetic horizontal hero nameplate inspired by contemporary studio typography.
 * Renders the single <h1> on Home, loops continuously on the CSS compositor thread with
 * subtle Tier A scroll-linked lateral drift, and falls back to a clean static wrapped <h1>
 * under OS prefers-reduced-motion (Tier C).
 */
export function HeroMarquee() {
  const { tier, reduced } = useMotion();
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tier !== 'A' || reduced || !parallaxRef.current) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    void loadScrollTrigger().then(({ gsap }) => {
      if (cancelled || !parallaxRef.current) return;
      const target = parallaxRef.current;
      ctx = gsap.context(() => {
        gsap.to(target, {
          x: -140,
          ease: 'none',
          scrollTrigger: {
            trigger: target.closest('[data-section="hero"]') ?? target,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        });
      }, target);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduced, tier]);

  const isStatic = tier === 'C' || reduced;

  if (isStatic) {
    return (
      <div className="mx-auto w-full max-w-[var(--container)] px-[var(--gutter)] pb-10">
        <h1
          tabIndex={-1}
          className="font-sans text-[length:clamp(2.8rem,8.5vw,8.5rem)] font-normal leading-[0.95] tracking-[-0.03em] text-[var(--c-dark-text)] outline-none"
        >
          Surya <em className="font-display font-normal text-accent italic">Pamungkas</em>
        </h1>
      </div>
    );
  }

  return (
    <div
      style={{ '--marquee-duration': '24s' } as CSSProperties}
      className="marquee-root relative w-full overflow-hidden pb-6 sm:pb-10"
    >
      <div ref={parallaxRef} className="w-full overflow-hidden will-change-transform">
        <div className="marquee-track flex w-max items-baseline">
          <div className="flex shrink-0 items-baseline whitespace-nowrap">
            <h1
              tabIndex={-1}
              className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-normal leading-[0.95] tracking-[-0.035em] text-[var(--c-dark-text)] outline-none sm:pr-14"
            >
              Surya <em className="font-display font-normal text-accent italic">Pamungkas</em>
            </h1>
            <span
              aria-hidden="true"
              className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-light leading-[0.95] text-white/30 sm:pr-14"
            >
              —
            </span>
            <span
              aria-hidden="true"
              className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-normal leading-[0.95] tracking-[-0.035em] text-[var(--c-dark-text)] sm:pr-14"
            >
              Surya <em className="font-display font-normal text-accent italic">Pamungkas</em>
            </span>
            <span
              aria-hidden="true"
              className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-light leading-[0.95] text-white/30 sm:pr-14"
            >
              —
            </span>
          </div>

          <div aria-hidden="true" className="flex shrink-0 items-baseline whitespace-nowrap">
            <span className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-normal leading-[0.95] tracking-[-0.035em] text-[var(--c-dark-text)] sm:pr-14">
              Surya <em className="font-display font-normal text-accent italic">Pamungkas</em>
            </span>
            <span className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-light leading-[0.95] text-white/30 sm:pr-14">
              —
            </span>
            <span className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-normal leading-[0.95] tracking-[-0.035em] text-[var(--c-dark-text)] sm:pr-14">
              Surya <em className="font-display font-normal text-accent italic">Pamungkas</em>
            </span>
            <span className="inline-block pr-10 font-sans text-[length:clamp(4rem,11.5vw,11.5rem)] font-light leading-[0.95] text-white/30 sm:pr-14">
              —
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
