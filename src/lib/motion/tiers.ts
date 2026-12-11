export type MotionTier = 'A' | 'B' | 'C';

export interface CapabilityProbeInput {
  reducedMotion: boolean;
  forcedCalm: boolean;
  saveData: boolean;
  hardwareConcurrency: number;
  deviceMemory: number;
}

export const FORCED_CALM_STORAGE_KEY = 'sp-reduced';
export const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

export function isFinePointer(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(FINE_POINTER_QUERY).matches;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Pure tier resolver used by both runtime detection and unit tests.
 */
export function resolveTierFromCapabilities(input: CapabilityProbeInput): MotionTier {
  if (input.reducedMotion || input.forcedCalm) return 'C';
  if (input.saveData) return 'B';
  if (input.hardwareConcurrency <= 2 || input.deviceMemory <= 2) return 'B';
  return 'A';
}

/**
 * Detects initial motion tier from browser capabilities and user preferences.
 */
export function detectInitialTier(): MotionTier {
  if (typeof window === 'undefined') return 'A';

  const reducedMotion = prefersReducedMotion();
  let forcedCalm = false;
  try {
    forcedCalm = window.localStorage.getItem(FORCED_CALM_STORAGE_KEY) === '1';
  } catch {
    forcedCalm = false;
  }

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };

  return resolveTierFromCapabilities({
    reducedMotion,
    forcedCalm,
    saveData: Boolean(nav.connection?.saveData),
    hardwareConcurrency: nav.hardwareConcurrency ?? 8,
    deviceMemory: nav.deviceMemory ?? 8,
  });
}
