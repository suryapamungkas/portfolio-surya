'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { cn } from '@/lib/utils/cn';
import { useMotion } from '@/components/motion/MotionProvider';
import {
  createSignalPipeline,
  DEFAULT_SIGNAL_FIELD_CONFIG,
  type CompiledSignalPipeline,
  type SignalFieldConfig,
} from './webgl-utils';

export interface SignalFieldProps {
  config?: Partial<SignalFieldConfig>;
  mode?: 'default' | 'lost';
  className?: string;
  /** Allows pointer interaction inside bounded containers such as Lab L2 */
  interactiveInTuner?: boolean;
}

/**
 * Raw WebGL2 full-screen triangle dot-grid shader (S2, §7.6).
 * Clamps DPR <= 1.5, auto-reduces scale if frame time exceeds 20 ms over 1 s,
 * pauses offscreen or on hidden tabs, and falls back to CSS dot-grid without layout shift.
 */
export function SignalField({
  config,
  mode = 'default',
  className,
  interactiveInTuner = false,
}: SignalFieldProps) {
  const { tier, reduced } = useMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const mergedConfig: SignalFieldConfig = {
    density: config?.density ?? DEFAULT_SIGNAL_FIELD_CONFIG.density,
    noise: config?.noise ?? DEFAULT_SIGNAL_FIELD_CONFIG.noise,
    force: config?.force ?? DEFAULT_SIGNAL_FIELD_CONFIG.force,
    speed: config?.speed ?? DEFAULT_SIGNAL_FIELD_CONFIG.speed,
  };

  const configRef = useRef(mergedConfig);
  useEffect(() => {
    configRef.current = {
      density: config?.density ?? DEFAULT_SIGNAL_FIELD_CONFIG.density,
      noise: config?.noise ?? DEFAULT_SIGNAL_FIELD_CONFIG.noise,
      force: config?.force ?? DEFAULT_SIGNAL_FIELD_CONFIG.force,
      speed: config?.speed ?? DEFAULT_SIGNAL_FIELD_CONFIG.speed,
    };
  }, [config?.density, config?.force, config?.noise, config?.speed]);

  const shouldRunShader = (tier === 'A' && !reduced) || interactiveInTuner;

  useEffect(() => {
    if (!shouldRunShader) return;

    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
      failIfMajorPerformanceCaveat: !interactiveInTuner,
    });

    if (!gl) {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const unmaskedRenderer = debugExt
      ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) ?? '')
      : '';
    const rendererInfo = `${String(gl.getParameter(gl.RENDERER) ?? '')} ${unmaskedRenderer}`;
    const isSoftwareRenderer = /swiftshader|llvmpipe|software|basic render/i.test(rendererInfo);

    // Avoid burning CPU on software-emulated WebGL for the decorative hero backdrop;
    // keep the interactive Lab tuner enabled when the user explicitly opens /lab.
    if (isSoftwareRenderer && !interactiveInTuner) {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    let pipeline: CompiledSignalPipeline | null = createSignalPipeline(gl);
    if (!pipeline) {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    let renderScale = isSoftwareRenderer ? 0.5 : 1.0;
    let cssWidth = 1;
    let cssHeight = 1;
    let pixelScale = 1;

    let inView = true;
    let scrolledPast = false;
    let tabVisible = document.visibilityState === 'visible';
    let contextLost = false;
    let slowFrameBudget = 0;

    const pointerTarget = { x: 0.5, y: 0.5, active: 0 };
    const pointerCurrent = { x: 0.5, y: 0.5, active: 0 };
    let scrollProgress = 0;

    let simTime = 0;
    let lastTickSec = gsap.ticker.time;
    let slowWindowSec = 0;
    let slowWeightedSum = 0;

    const syncCanvasSize = () => {
      const rect = wrapper.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width));
      cssHeight = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      pixelScale = dpr * renderScale;
      const targetW = Math.max(1, Math.round(cssWidth * pixelScale));
      const targetH = Math.max(1, Math.round(cssHeight * pixelScale));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        gl.viewport(0, 0, targetW, targetH);
      }
    };

    syncCanvasSize();

    const drawFrame = (dtSec: number) => {
      if (contextLost || !pipeline) return;
      const cfg = configRef.current;
      const mobileDensityBoost = cssWidth < 640 && !interactiveInTuner ? 4 : 0;

      if (!reduced && tier !== 'C') {
        simTime += dtSec * cfg.speed;
      }

      const lerpFactor = 1 - Math.pow(0.0015, Math.min(dtSec, 0.1));
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * lerpFactor;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * lerpFactor;
      pointerCurrent.active += (pointerTarget.active - pointerCurrent.active) * lerpFactor;

      gl.useProgram(pipeline.program);
      gl.bindVertexArray(pipeline.vao);

      gl.uniform1f(pipeline.uniforms.uTime, simTime);
      gl.uniform2f(pipeline.uniforms.uPointer, pointerCurrent.x, pointerCurrent.y);
      gl.uniform1f(pipeline.uniforms.uPointerStrength, pointerCurrent.active);
      gl.uniform2f(pipeline.uniforms.uResolution, canvas.width, canvas.height);
      gl.uniform1f(pipeline.uniforms.uPixelScale, pixelScale);
      gl.uniform1f(pipeline.uniforms.uScroll, scrollProgress);
      gl.uniform1f(pipeline.uniforms.uDensity, cfg.density + mobileDensityBoost);
      gl.uniform1f(pipeline.uniforms.uNoise, cfg.noise);
      gl.uniform1f(
        pipeline.uniforms.uForce,
        isCoarsePointer && !interactiveInTuner ? 0 : cfg.force,
      );
      gl.uniform1f(pipeline.uniforms.uLostMode, mode === 'lost' ? 1.0 : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };

    // Draw initial frame immediately
    drawFrame(0);

    const onTick = (timeSec: number) => {
      const dt = Math.max(0, Math.min(timeSec - lastTickSec, 0.1));
      lastTickSec = timeSec;

      if (!inView || scrolledPast || !tabVisible || contextLost) return;
      if ((reduced || tier === 'C') && interactiveInTuner) {
        // Under reduced motion in Lab Tuner, render static updates without continuous motion
        drawFrame(0);
        return;
      }

      // Under heavy CPU/GPU load (> 26ms frame delta), pace ambient shader redraws to ~30Hz.
      if (!interactiveInTuner && dt > 0.026) {
        slowFrameBudget += dt;
        if (slowFrameBudget < 0.034) return;
        slowFrameBudget = 0;
      }

      // Adaptive scale downgrade if average frame delta exceeds 20 ms across 1 s
      if (renderScale > 0.75 && dt > 0) {
        slowWindowSec += dt;
        slowWeightedSum += dt * 1000 * dt;
        if (slowWindowSec >= 1.0) {
          const avgMs = slowWeightedSum / slowWindowSec;
          if (avgMs > 20) {
            renderScale = 0.75;
            syncCanvasSize();
          }
          slowWindowSec = 0;
          slowWeightedSum = 0;
        }
      }

      drawFrame(dt);
    };

    gsap.ticker.add(onTick);

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const resizeObserver = new ResizeObserver(() => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        syncCanvasSize();
        drawFrame(0);
      }, 120);
    });
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          inView = entry.isIntersecting;
          lastTickSec = gsap.ticker.time;
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(wrapper);

    const onVisibilityChange = () => {
      tabVisible = document.visibilityState === 'visible';
      lastTickSec = gsap.ticker.time;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let rectLeft = 0;
    let rectWidth = 1;
    let rectHeight = 1;
    let docTop = 0;

    const measureRect = () => {
      const rect = wrapper.getBoundingClientRect();
      rectLeft = rect.left;
      rectWidth = Math.max(1, rect.width);
      rectHeight = Math.max(1, rect.height);
      docTop = rect.top + window.scrollY;
      if (!interactiveInTuner) {
        scrollProgress = Math.max(0, Math.min(1, (window.scrollY - docTop) / rectHeight));
      }
    };

    const onScroll = () => {
      if (!interactiveInTuner) {
        const scrollDelta = window.scrollY - docTop;
        scrolledPast = scrollDelta > rectHeight;
        scrollProgress = Math.max(0, Math.min(1, scrollDelta / rectHeight));
      }
    };

    measureRect();

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarsePointer && !interactiveInTuner) return;
      const currentTop = docTop - window.scrollY;
      const x = (e.clientX - rectLeft) / rectWidth;
      const y = 1 - (e.clientY - currentTop) / rectHeight;
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        pointerTarget.x = x;
        pointerTarget.y = y;
        pointerTarget.active = 1;
      } else {
        pointerTarget.active = 0;
      }
    };

    const onPointerLeave = () => {
      pointerTarget.active = 0;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureRect, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };

    const onContextRestored = () => {
      pipeline = createSignalPipeline(gl);
      if (!pipeline) {
        setWebglUnavailable(true);
        return;
      }
      contextLost = false;
      syncCanvasSize();
      drawFrame(0);
    };

    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      gsap.ticker.remove(onTick);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureRect);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      pipeline?.dispose();
    };
  }, [interactiveInTuner, mode, reduced, shouldRunShader, tier]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-signal-field={webglUnavailable || !shouldRunShader ? 'fallback' : 'webgl'}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      {/* Static / Tier B CSS fallback is always layered underneath so first paint & failure drill have zero CLS */}
      <div className="signal-grid-bg signal-grid-drift absolute inset-0" />
      {shouldRunShader && !webglUnavailable ? (
        <canvas ref={canvasRef} className="relative block h-full w-full" />
      ) : null}
    </div>
  );
}
