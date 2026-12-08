'use client';

import { useEffect, useRef } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
import { useMotion } from './MotionProvider';

const BASE_SPEED = 0.032; // ~26s per seamless half-loop at 60Hz
const BOOST_FACTOR = 0.085;
const MAX_BOOST = 5.0;

/**
 * Giant bidirectional scroll-velocity hero nameplate.
 * Renders the single <h1> on Home, glides smoothly left at rest, accelerates leftward on
 * downward scroll, and seamlessly reverses rightward on upward scroll (zero phase jump).
 * Active in Tier A & Tier B; pauses offscreen via IntersectionObserver; static in Tier C.
 */
export function HeroMarquee() {
  const { tier, reduced } = useMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const isStatic = tier === 'C' || reduced;

  useEffect(() => {
    if (isStatic) return;
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;

    let cancelled = false;
    let inView = true;
    let cleanup: (() => void) | null = null;

    const observedTarget = root.closest('[data-section="hero"]') ?? root;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '40px 0px' },
    );
    io.observe(observedTarget);

    let xPercent = 0;
    let direction = -1;
    let velocityBoost = 0;
    let lastScrollY = window.scrollY;
    let lastWheelAt = 0;

    track.dataset.direction = String(direction);

    const applyImpulse = (deltaY: number, scale: number) => {
      const nextDir = deltaY > 0 ? -1 : 1;
      if (nextDir !== direction) {
        direction = nextDir;
        track.dataset.direction = String(direction);
      }
      const nextBoost = Math.min(MAX_BOOST, Math.abs(deltaY) * scale);
      if (nextBoost > velocityBoost) {
        velocityBoost = nextBoost;
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 0.5) return;
      lastWheelAt = performance.now();
      applyImpulse(e.deltaY, 0.04);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollY;
      lastScrollY = currentY;
      if (Math.abs(deltaY) < 0.25) return;
      // Avoid tiny opposite Lenis residual inertia overriding an immediate wheel reversal.
      if (performance.now() - lastWheelAt < 120 && Math.abs(deltaY) < 2) return;
      applyImpulse(deltaY, 0.055);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    void loadGsap().then((gsap) => {
      if (cancelled || !trackRef.current) return;

      const setX = gsap.quickSetter(track, 'xPercent');
      setX(xPercent);

      const tick = (_time: number, deltaTime: number) => {
        if (!inView || document.hidden) return;
        const dt = Math.min(deltaTime, 50) / 16.6667;

        if (velocityBoost > 0.005) {
          velocityBoost *= Math.pow(0.89, dt);
        } else {
          velocityBoost = 0;
        }

        xPercent += direction * (BASE_SPEED + velocityBoost * BOOST_FACTOR) * dt;
        while (xPercent <= -50) xPercent += 50;
        while (xPercent > 0) xPercent -= 50;

        setX(xPercent);
      };

      gsap.ticker.add(tick);

      cleanup = () => {
        gsap.ticker.remove(tick);
        gsap.set(track, { clearProps: 'transform' });
      };
    });

    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      delete track.dataset.direction;
      cleanup?.();
    };
  }, [isStatic]);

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
    <div ref={rootRef} className="relative w-full overflow-hidden pb-6 sm:pb-10">
      <div
        ref={trackRef}
        data-hero-marquee-track=""
        className="flex w-max items-baseline will-change-transform"
      >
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
  );
}
