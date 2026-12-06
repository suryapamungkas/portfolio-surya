'use client';

import { useEffect, useRef } from 'react';
import { loadScrollTrigger } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { useMotion } from '@/components/motion/MotionProvider';

interface MetricCounterProps {
  value: string;
}

/**
 * Animates leading integer values once on viewport entry in Tier A while keeping the
 * complete final value present in SSR HTML from start (A12). Instant in Tier B/C.
 */
export function MetricCounter({ value }: MetricCounterProps) {
  const { tier, reduced } = useMotion();
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || tier !== 'A' || reduced) return;

    const match = /^(\d+)(.*)$/.exec(value.trim());
    if (!match) return;

    const targetNum = Number(match[1]);
    const suffix = match[2] ?? '';
    if (!Number.isFinite(targetNum) || targetNum <= 1) return;

    let cancelled = false;
    let ctx: { revert: () => void } | null = null;

    void loadScrollTrigger().then(({ gsap }) => {
      if (cancelled || !textRef.current) return;
      ctx = gsap.context(() => {
        const proxy = { count: 0 };
        gsap.to(proxy, {
          count: targetNum,
          duration: MOTION_DURATIONS.slow,
          ease: MOTION_EASES.outExpo,
          snap: { count: 1 },
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(proxy.count)}${suffix}`;
          },
          onComplete: () => {
            el.textContent = value;
          },
        });
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [reduced, tier, value]);

  return <span ref={textRef}>{value}</span>;
}
