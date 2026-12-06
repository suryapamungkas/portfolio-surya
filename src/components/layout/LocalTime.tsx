'use client';

import { useEffect, useRef, useState } from 'react';
import { loadGsap } from '@/lib/motion/gsap';
import { MOTION_DURATIONS, MOTION_EASES } from '@/lib/motion/eases';
import { computeTimeBridge, msUntilNextMinute, type TimeBridgeSnapshot } from '@/lib/utils/time';
import { useMotion } from '@/components/motion/MotionProvider';

interface LocalTimeProps {
  timeZone: string;
}

/**
 * Hydration-safe Time Bridge widget (S7, A20).
 * Renders static fallback during SSR, then updates on whole-minute boundaries without layout shift.
 */
export function LocalTime({ timeZone }: LocalTimeProps) {
  const { tier, reduced } = useMotion();
  const [snapshot, setSnapshot] = useState<TimeBridgeSnapshot | null>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const refresh = (animateTick: boolean) => {
      const next = computeTimeBridge(timeZone, visitorTz, new Date());
      setSnapshot(next);

      if (animateTick && tier !== 'C' && !reduced && textRef.current) {
        const el = textRef.current;
        void loadGsap().then((gsap) => {
          gsap.fromTo(
            el,
            { opacity: 0.35 },
            {
              opacity: 1,
              duration: MOTION_DURATIONS.fast,
              ease: MOTION_EASES.outQuad,
              clearProps: 'opacity',
            },
          );
        });
      }

      timer = setTimeout(() => refresh(true), msUntilNextMinute(new Date()));
    };

    queueMicrotask(() => refresh(false));

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [reduced, tier, timeZone]);

  if (!snapshot) {
    return (
      <p className="mt-2 min-h-6 font-mono text-sm text-text" aria-live="off">
        Surabaya, Indonesia (WIB / UTC+7)
      </p>
    );
  }

  const displayAbbr =
    timeZone === 'Asia/Jakarta' && snapshot.ownerZoneAbbr.startsWith('GMT+7')
      ? 'WIB'
      : snapshot.ownerZoneAbbr;

  return (
    <p className="mt-2 min-h-6 font-mono text-sm text-text tabular-nums" aria-live="off">
      <span ref={textRef}>
        It&apos;s {snapshot.ownerTime} for me ({displayAbbr}). {snapshot.offsetLabel}.
      </span>
    </p>
  );
}
