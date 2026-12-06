'use client';

type GsapInstance = typeof import('gsap').gsap;
type ScrollTriggerPlugin = typeof import('gsap/ScrollTrigger').ScrollTrigger;
type SplitTextPlugin = typeof import('gsap/SplitText').SplitText;
type FlipPlugin = typeof import('gsap/Flip').Flip;

let gsapPromise: Promise<GsapInstance> | null = null;
let scrollTriggerPromise: Promise<{
  gsap: GsapInstance;
  ScrollTrigger: ScrollTriggerPlugin;
}> | null = null;
let splitTextPromise: Promise<{ gsap: GsapInstance; SplitText: SplitTextPlugin }> | null = null;
let flipPromise: Promise<{ gsap: GsapInstance; Flip: FlipPlugin }> | null = null;

/**
 * Dynamically loads core GSAP after hydration so critical initial JS stays <= 170 KB gzipped (§9.1, §9.2).
 */
export function loadGsap(): Promise<GsapInstance> {
  if (!gsapPromise) {
    gsapPromise = import('gsap').then((mod) => mod.gsap);
  }
  return gsapPromise;
}

export function loadScrollTrigger() {
  if (!scrollTriggerPromise) {
    scrollTriggerPromise = Promise.all([loadGsap(), import('gsap/ScrollTrigger')]).then(
      ([gsap, mod]) => {
        gsap.registerPlugin(mod.ScrollTrigger);
        return { gsap, ScrollTrigger: mod.ScrollTrigger };
      },
    );
  }
  return scrollTriggerPromise;
}

/**
 * Refreshes ScrollTrigger positions only if ScrollTrigger has already been loaded by an active page,
 * avoiding unnecessary 18 KB plugin downloads on static routes (/about, /contact, /work).
 */
export function refreshScrollTriggerIfLoaded(): void {
  if (!scrollTriggerPromise) return;
  void scrollTriggerPromise.then(({ ScrollTrigger }) => {
    ScrollTrigger.refresh();
  });
}

export function loadSplitText() {
  if (!splitTextPromise) {
    splitTextPromise = Promise.all([loadGsap(), import('gsap/SplitText')]).then(([gsap, mod]) => {
      gsap.registerPlugin(mod.SplitText);
      return { gsap, SplitText: mod.SplitText };
    });
  }
  return splitTextPromise;
}

export function loadFlip() {
  if (!flipPromise) {
    flipPromise = Promise.all([loadGsap(), import('gsap/Flip')]).then(([gsap, mod]) => {
      gsap.registerPlugin(mod.Flip);
      return { gsap, Flip: mod.Flip };
    });
  }
  return flipPromise;
}
