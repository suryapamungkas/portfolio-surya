'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';
import { useMotion } from './MotionProvider';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);
}

interface SectionGeometry {
  height: number;
  anchors: number[];
  pathD: string;
}

function buildThreadPath(height: number, anchors: number[]): string {
  if (height <= 0) return 'M 12 0 L 12 1';
  const segments: string[] = ['M 12 0'];
  let cursorY = 0;

  for (const rawY of anchors) {
    const y = Math.max(8, Math.min(height - 16, Math.round(rawY)));
    if (y <= cursorY + 12) continue;
    segments.push(`L 12 ${y - 6}`);
    segments.push(`L 18 ${y}`);
    segments.push(`L 12 ${y + 6}`);
    cursorY = y + 6;
  }

  segments.push(`L 12 ${Math.round(height)}`);
  return segments.join(' ');
}

/**
 * Scroll Thread (S3, A06): single aria-hidden SVG line linking [data-section] anchors on Home.
 * Draws dynamically via DrawSVGPlugin + ScrollTrigger scrub in Tier A, renders statically in Tier B,
 * and hides completely in Tier C.
 */
export function ScrollThread() {
  const { tier, reduced } = useMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const activePathRef = useRef<SVGPathElement>(null);
  const headDotRef = useRef<SVGCircleElement>(null);
  const [geometry, setGeometry] = useState<SectionGeometry>({
    height: 0,
    anchors: [],
    pathD: 'M 12 0 L 12 1',
  });

  useEffect(() => {
    if (tier === 'C' || reduced) return;
    if (!window.matchMedia('(min-width: 1536px)').matches) return;
    const svg = svgRef.current;
    const container = svg?.parentElement;
    if (!svg || !container) return;

    const measure = () => {
      const containerRect = container.getBoundingClientRect();
      const totalHeight = Math.max(1, Math.round(container.scrollHeight));
      const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-section]'));
      const anchors = sections.map((sec) => {
        const rect = sec.getBoundingClientRect();
        return Math.round(rect.top - containerRect.top + 48);
      });

      setGeometry({
        height: totalHeight,
        anchors,
        pathD: buildThreadPath(totalHeight, anchors),
      });
    };

    measure();

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        ScrollTrigger.refresh();
      }, 150);
    });
    ro.observe(container);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      ro.disconnect();
    };
  }, [reduced, tier]);

  useGSAP(
    () => {
      if (tier !== 'A' || reduced || geometry.height <= 0) return;

      const svg = svgRef.current;
      const container = svg?.parentElement;
      const pathEl = activePathRef.current;
      const dotEl = headDotRef.current;
      if (!svg || !container || !pathEl || !dotEl) return;

      void DrawSVGPlugin;

      gsap.set(pathEl, { drawSVG: '0%' });
      const setDotY = gsap.quickSetter(dotEl, 'y', 'px');

      gsap.to(pathEl, {
        drawSVG: '100%',
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.35,
          onUpdate: (self) => {
            setDotY(self.progress * geometry.height);
          },
        },
      });
    },
    {
      scope: svgRef,
      dependencies: [tier, reduced, geometry.height, geometry.pathD],
      revertOnUpdate: true,
    },
  );

  if (tier === 'C' || reduced) {
    return null;
  }

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      width="24"
      height={geometry.height || 1}
      viewBox={`0 0 24 ${Math.max(1, geometry.height)}`}
      className="pointer-events-none absolute top-0 left-[max(0.25rem,calc((100%-var(--container))/2-1.5rem))] z-[var(--z-thread)] hidden select-none 2xl:block"
    >
      {/* Subtle architectural guide */}
      <path d={geometry.pathD} fill="none" stroke="rgba(20, 21, 23, 0.14)" strokeWidth="1" />

      {/* Section anchor nodes */}
      {geometry.anchors.map((y, idx) => (
        <circle
          key={`${idx}-${y}`}
          cx="18"
          cy={y}
          r="2.5"
          fill="#f5f4f0"
          stroke="rgba(20, 77, 57, 0.55)"
          strokeWidth="1.25"
        />
      ))}

      {/* Active signal stroke */}
      {tier === 'A' ? (
        <>
          <path
            ref={activePathRef}
            d={geometry.pathD}
            fill="none"
            stroke="#144d39"
            strokeWidth="1.5"
          />
          <circle
            ref={headDotRef}
            cx="12"
            cy="0"
            r="4"
            fill="#c8ff4a"
            stroke="#141517"
            strokeWidth="1.25"
          />
        </>
      ) : null}
    </svg>
  );
}
