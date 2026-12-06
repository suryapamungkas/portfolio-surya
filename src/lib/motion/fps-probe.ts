'use client';

import { ensureGsapRegistered, gsap } from './gsap';

const INITIAL_SAMPLE_COUNT = 45;
const INITIAL_MIN_FPS = 45;
const SUSTAINED_WINDOW_MS = 2000;
const SUSTAINED_MIN_FPS = 40;
const MAX_REASONABLE_DELTA_MS = 250; // ignores tab-switch pauses

/**
 * Monitors frame pacing on GSAP's shared ticker and triggers a one-way downgrade A -> B on slow devices.
 */
export function startFpsProbe(onDowngrade: () => void): () => void {
  ensureGsapRegistered();

  let active = true;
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

  const tick = () => {
    if (!active || document.hidden) return;
    const now = performance.now();
    const dt = now - lastTime;
    lastTime = now;

    // Ignore extreme gaps from background pauses or breakpoints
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
      if (avgFps < SUSTAINED_MIN_FPS) {
        active = false;
        cleanup();
        onDowngrade();
        return;
      }
      windowStart = now;
      windowFrames = 0;
    }
  };

  const cleanup = () => {
    gsap.ticker.remove(tick);
    document.removeEventListener('visibilitychange', handleVisibility);
  };

  document.addEventListener('visibilitychange', handleVisibility);
  gsap.ticker.add(tick);

  return () => {
    active = false;
    cleanup();
  };
}
