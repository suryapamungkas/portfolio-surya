'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { detectInitialTier, FORCED_CALM_STORAGE_KEY, type MotionTier } from '@/lib/motion/tiers';
import { startFpsProbe } from '@/lib/motion/fps-probe';

interface MotionSnapshot {
  tier: MotionTier;
  reduced: boolean;
  forcedCalm: boolean;
}

const SERVER_SNAPSHOT: MotionSnapshot = {
  tier: 'A',
  reduced: false,
  forcedCalm: false,
};

let clientSnapshot: MotionSnapshot | null = null;
let fpsDowngraded = false;
const listeners = new Set<() => void>();

function computeSnapshot(): MotionSnapshot {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let forcedCalm = false;
  try {
    forcedCalm = window.localStorage.getItem(FORCED_CALM_STORAGE_KEY) === '1';
  } catch {
    forcedCalm = false;
  }

  let tier = detectInitialTier();
  if (tier === 'A' && fpsDowngraded) {
    tier = 'B';
  }

  return {
    tier,
    reduced: reducedMotion || forcedCalm || tier === 'C',
    forcedCalm,
  };
}

function emitChange() {
  clientSnapshot = computeSnapshot();
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.tier = clientSnapshot.tier;
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribeMotionStore(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(listener);
    };
  }

  if (!clientSnapshot) {
    clientSnapshot = computeSnapshot();
  }

  const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMediaChange = () => emitChange();
  mql.addEventListener('change', onMediaChange);

  return () => {
    listeners.delete(listener);
    mql.removeEventListener('change', onMediaChange);
  };
}

function getClientSnapshot(): MotionSnapshot {
  if (!clientSnapshot) {
    clientSnapshot = computeSnapshot();
  }
  return clientSnapshot;
}

function getServerSnapshot(): MotionSnapshot {
  return SERVER_SNAPSHOT;
}

export interface MotionContextValue extends MotionSnapshot {
  setForcedCalm: (value: boolean) => void;
  toggleForcedCalm: () => void;
}

const MotionContext = createContext<MotionContextValue>({
  ...SERVER_SNAPSHOT,
  setForcedCalm: () => {},
  toggleForcedCalm: () => {},
});

/**
 * Provides motion tier (A/B/C), live reduced-motion state, runtime FPS downgrade probe,
 * and marks html[data-motion="ready"] once hydrated.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(subscribeMotionStore, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = 'ready';
    root.dataset.tier = snapshot.tier;
    root.classList.remove('motion-failed');
  }, [snapshot.tier]);

  useEffect(() => {
    if (snapshot.tier !== 'A' || fpsDowngraded) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const stopProbe = startFpsProbe(() => {
      fpsDowngraded = true;
      emitChange();
    });
    return stopProbe;
  }, [snapshot.tier]);

  const setForcedCalm = useCallback((value: boolean) => {
    try {
      if (value) {
        window.localStorage.setItem(FORCED_CALM_STORAGE_KEY, '1');
      } else {
        window.localStorage.removeItem(FORCED_CALM_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    emitChange();
  }, []);

  const toggleForcedCalm = useCallback(() => {
    const current = getClientSnapshot().forcedCalm;
    setForcedCalm(!current);
  }, [setForcedCalm]);

  const value = useMemo<MotionContextValue>(
    () => ({
      ...snapshot,
      setForcedCalm,
      toggleForcedCalm,
    }),
    [snapshot, setForcedCalm, toggleForcedCalm],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export function useMotion(): MotionContextValue {
  return useContext(MotionContext);
}
