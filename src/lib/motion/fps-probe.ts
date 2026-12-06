'use client';

import { loadGsap } from './gsap';

const INITIAL_SAMPLE_COUNT = 45;
const INITIAL_MIN_FPS = 45;
const SUSTAINED_WINDOW_MS = 2000;
const SUSTAINED_MIN_FPS = 40;
const MAX_REASONABLE_DELTA_MS = 250;

/**
 * Samples frame pacing on GSAP's shared ticker after initial load settles:
 * 45-frame median check followed by one 2 s verification window, downgrading A -> B if slow,
 * then detaching cleanly so static pages consume zero idle RAF/CPU (§7.1, §9.3).
 */
export function startFpsProbe(onDowngrade: () => void): () => void {
  let active = true;
  let removeTicker: (() => void) | null = null;
  let startTimer: ReturnType<typeof setTimeout> | null = null;

  let lastTime = performance.now();
  const initialSamples: number[] = [];
  let initialEvaluated = false;

  let windowStart = performance.now();
  let windowFrames = 0;

  const resetClocks = () => {
    lastTime = performance.now();
    windowStart = lastTime;
    windowFrames = 0;
  };

  const handleVisibility = () => {
    if (!document.hidden) {
      resetClocks();
    }
  };

  const cleanup = () => {
    if (startTimer) {
      clearTimeout(startTimer);
      startTimer = null;
    }
    removeTicker?.();
    removeTicker = null;
    document.removeEventListener('visibilitychange', handleVisibility);
  };

  const tick = () => {
    if (!active || document.hidden) return;
    const now = performance.now();
    const dt = now - lastTime;
    lastTime = now;

    if (dt <= 0 || dt > MAX_REASONABLE_DELTA_MS) {
      resetClocks();
      return;
    }

    if (!initialEvaluated) {
      initialSamples.push(dt);
      if (initialSamples.length >= INITIAL_SAMPLE_COUNT) {
        initialEvaluated = true;
        const sorted = [...initialSamples].sort((a, b) => a - b);
        const medianMs = sorted[Math.floor(sorted.length / 2)] ?? 16.6;
        const impliedFps = 1000 / medianMs;
        if (impliedFps < INITIAL_MIN_FPS) {
          active = false;
          cleanup();
          onDowngrade();
          return;
        }
        windowStart = now;
        windowFrames = 0;
      }
      return;
    }

    windowFrames++;
    const elapsed = now - windowStart;
    if (elapsed >= SUSTAINED_WINDOW_MS) {
      const avgFps = (windowFrames * 1000) / elapsed;
      active = false;
      cleanup();
      if (avgFps < SUSTAINED_MIN_FPS) {
        onDowngrade();
      }
    }
  };

  startTimer = setTimeout(() => {
    if (!active) return;
    document.addEventListener('visibilitychange', handleVisibility);
    void loadGsap().then((gsap) => {
      if (!active) return;
      resetClocks();
      gsap.ticker.add(tick);
      removeTicker = () => gsap.ticker.remove(tick);
    });
  }, 1200);

  return () => {
    active = false;
    cleanup();
  };
}
