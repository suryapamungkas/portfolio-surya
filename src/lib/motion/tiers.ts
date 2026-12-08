export type MotionTier = 'A' | 'B' | 'C';

export interface CapabilityProbeInput {
  reducedMotion: boolean;
  forcedCalm: boolean;
  saveData: boolean;
  hardwareConcurrency: number;
  deviceMemory: number;
}

export const FORCED_CALM_STORAGE_KEY = 'sp-reduced';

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

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
