export type TransitionPhase = 'idle' | 'covering' | 'navigating' | 'revealing';

export interface TransitionMachineState {
  phase: TransitionPhase;
  targetHref: string | null;
  label: string;
}

/**
 * Pure transition state machine helper ensuring rapid clicks cannot stack overlays
 * and failsafe recovery always returns to idle.
 */
export function createInitialTransitionState(): TransitionMachineState {
  return {
    phase: 'idle',
    targetHref: null,
    label: '',
  };
}

export function canStartTransition(
  state: TransitionMachineState,
  currentPathname: string,
  nextHref: string,
): boolean {
  if (state.phase !== 'idle') return false;
  const cleanNext = nextHref.split('#')[0] || '/';
  const cleanCurrent = currentPathname.split('#')[0] || '/';
  if (cleanNext === cleanCurrent && !nextHref.includes('?')) return false;
  return true;
}

export function formatDestinationLabel(href: string, explicitLabel?: string): string {
  if (explicitLabel) return `→ ${explicitLabel}`;
  const path = href.split('?')[0]?.split('#')[0] ?? '/';
  if (path === '/') return '→ Home';
  if (path === '/work') return '→ Work';
  if (path.startsWith('/work/')) {
    const slug = path.replace('/work/', '');
    return `→ ${slug.replace(/-/g, ' ')}`;
  }
  if (path === '/about') return '→ About';
  if (path === '/lab') return '→ Lab';
  if (path === '/contact') return '→ Contact';
  return `→ ${path}`;
}
