/**
 * Canonical motion durations (seconds) and GSAP easing curves derived from tokens.css.
 * Components must import durations/eases from this module rather than hard-coding values.
 */
export const MOTION_DURATIONS = {
  micro: 0.15,
  fast: 0.24,
  base: 0.48,
  slow: 0.72,
  hero: 0.9,
  wipeCover: 0.6,
  wipeReveal: 0.7,
  maskReveal: 1.0,
  flip: 0.6,
  roll: 0.4,
  popstateFade: 0.22,
  bootMax: 2.4,
  bootMin: 1.2,
  bootTierB: 1.0,
  transitionFailsafeMs: 3000,
} as const;

export const MOTION_EASES = {
  outExpo: 'expo.out',
  inOutQuart: 'power4.inOut',
  outQuad: 'power2.out',
} as const;
