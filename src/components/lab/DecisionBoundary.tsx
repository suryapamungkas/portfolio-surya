'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  classifyKnn,
  generateClusterSample,
  type LabClassId,
  type LabeledPoint,
} from '@/lib/lab/knn';
import { cn } from '@/lib/utils/cn';

interface ClassPaletteItem {
  id: LabClassId;
  name: string;
  keyHint: string;
  shapeLabel: string;
  hex: string;
  rgb: [number, number, number];
}

const CLASS_META: readonly ClassPaletteItem[] = [
  {
    id: 0,
    name: 'Class A',
    keyHint: '1',
    shapeLabel: 'Circle',
    hex: '#c8ff4a',
    rgb: [200, 255, 74],
  },
  {
    id: 1,
    name: 'Class B',
    keyHint: '2',
    shapeLabel: 'Square',
    hex: '#ffb347',
    rgb: [255, 179, 71],
  },
  {
    id: 2,
    name: 'Class C',
    keyHint: '3',
    shapeLabel: 'Triangle',
    hex: '#5ce1e6',
    rgb: [92, 225, 230],
  },
] as const;

const GRID_COLS = 96;
const GRID_ROWS = 60;
const CANVAS_W = 640;
const CANVAS_H = 400;

function generateRandomizedClusters(classes: 2 | 3, seedOffset: number): LabeledPoint[] {
  const base = generateClusterSample(classes, 7);
  return base.map((pt, idx) => {
    const jitterX = Math.sin(seedOffset * 3.1 + idx * 1.7) * 0.055;
    const jitterY = Math.cos(seedOffset * 2.3 + idx * 2.1) * 0.055;
    return {
      x: Math.min(0.94, Math.max(0.06, pt.x + jitterX)),
      y: Math.min(0.94, Math.max(0.06, pt.y + jitterY)),
      label: pt.label,
    };
  });
}

/**
 * Lab L1 — Decision Boundary Playground (§6.6).
 * Pure client-side weighted k-NN (k = 5) classifier with distinct marker shapes + colors,
 * pointer placement, and full keyboard crosshair operability.
 */
export function DecisionBoundary() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const seedRef = useRef(1);

  const [classCount, setClassCount] = useState<2 | 3>(3);
  const [activeClass, setActiveClass] = useState<LabClassId>(0);
  const [points, setPoints] = useState<LabeledPoint[]>(() => generateClusterSample(3, 7));
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.5 });
  const [canvasFocused, setCanvasFocused] = useState(false);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const effectiveClass: LabClassId = classCount === 2 && activeClass === 2 ? 0 : activeClass;

  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!offscreenRef.current) {
      const off = document.createElement('canvas');
      off.width = GRID_COLS;
      off.height = GRID_ROWS;
      offscreenRef.current = off;
    }

    const off = offscreenRef.current;
    const offCtx = off.getContext('2d');
    if (!offCtx) return;

    const img = offCtx.createImageData(GRID_COLS, GRID_ROWS);
    const data = img.data;

    for (let gy = 0; gy < GRID_ROWS; gy++) {
      const qy = (gy + 0.5) / GRID_ROWS;
      for (let gx = 0; gx < GRID_COLS; gx++) {
        const qx = (gx + 0.5) / GRID_COLS;
        const idx = (gy * GRID_COLS + gx) * 4;

        if (points.length === 0) {
          data[idx] = 8;
          data[idx + 1] = 8;
          data[idx + 2] = 9;
          data[idx + 3] = 255;
          continue;
        }

        const { predicted, confidence } = classifyKnn(points, qx, qy, 5);
        const meta = CLASS_META[predicted] ?? CLASS_META[0]!;
        const strength = 0.08 + Math.max(0, confidence - 0.34) * 0.28;

        data[idx] = Math.round(8 + (meta.rgb[0] - 8) * strength);
        data[idx + 1] = Math.round(8 + (meta.rgb[1] - 8) * strength);
        data[idx + 2] = Math.round(9 + (meta.rgb[2] - 9) * strength);
        data[idx + 3] = 255;
      }
    }

    offCtx.putImageData(img, 0, 0);

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, CANVAS_W, CANVAS_H);

    // Subtle coordinate grid overlay
    ctx.strokeStyle = 'rgba(236, 233, 226, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 64; x < CANVAS_W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 50; y < CANVAS_H; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y);
      ctx.stroke();
    }

    // Draw training points using distinct geometric markers (circle, square, triangle)
    for (const pt of points) {
      const px = pt.x * CANVAS_W;
      const py = pt.y * CANVAS_H;
      const meta = CLASS_META[pt.label] ?? CLASS_META[0]!;

      ctx.fillStyle = meta.hex;
      ctx.strokeStyle = '#030303';
      ctx.lineWidth = 2;

      if (pt.label === 0) {
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (pt.label === 1) {
        ctx.beginPath();
        ctx.rect(px - 5.5, py - 5.5, 11, 11);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(px, py - 7);
        ctx.lineTo(px + 6.5, py + 5.5);
        ctx.lineTo(px - 6.5, py + 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Draw keyboard crosshair when canvas has focus
    if (canvasFocused) {
      const cx = cursor.x * CANVAS_W;
      const cy = cursor.y * CANVAS_H;
      const activeMeta = CLASS_META[effectiveClass] ?? CLASS_META[0]!;

      ctx.strokeStyle = '#ece9e2';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy);
      ctx.lineTo(cx + 12, cy);
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx, cy + 12);
      ctx.stroke();

      ctx.strokeStyle = activeMeta.hex;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, [canvasFocused, cursor.x, cursor.y, effectiveClass, points]);

  useEffect(() => {
    drawScene();
  }, [drawScene]);

  const addPoint = (x: number, y: number, label: LabClassId) => {
    const clampedX = Math.min(0.98, Math.max(0.02, x));
    const clampedY = Math.min(0.98, Math.max(0.02, y));
    setPoints((prev) => {
      const next = [...prev, { x: clampedX, y: clampedY, label }];
      const meta = CLASS_META[label] ?? CLASS_META[0]!;
      setStatusAnnouncement(
        `Placed ${meta.name} point at (${clampedX.toFixed(2)}, ${clampedY.toFixed(2)}). ${next.length} total points.`,
      );
      return next;
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / Math.max(1, rect.width);
    const y = (e.clientY - rect.top) / Math.max(1, rect.height);
    setCursor({ x, y });
    addPoint(x, y, effectiveClass);
  };

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = e.shiftKey ? 0.02 : 0.05;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setCursor((c) => ({ ...c, x: Math.max(0.02, c.x - step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setCursor((c) => ({ ...c, x: Math.min(0.98, c.x + step) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursor((c) => ({ ...c, y: Math.max(0.02, c.y - step) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursor((c) => ({ ...c, y: Math.min(0.98, c.y + step) }));
    } else if (e.key === '1') {
      e.preventDefault();
      setActiveClass(0);
      setStatusAnnouncement('Selected Class A (Circle)');
    } else if (e.key === '2') {
      e.preventDefault();
      setActiveClass(1);
      setStatusAnnouncement('Selected Class B (Square)');
    } else if (e.key === '3' && classCount === 3) {
      e.preventDefault();
      setActiveClass(2);
      setStatusAnnouncement('Selected Class C (Triangle)');
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      addPoint(cursor.x, cursor.y, effectiveClass);
    }
  };

  const handleSwitchClassCount = (nextCount: 2 | 3) => {
    setClassCount(nextCount);
    if (nextCount === 2) {
      if (activeClass === 2) setActiveClass(0);
      setPoints((prev) => prev.filter((p) => p.label !== 2));
    } else {
      setPoints(generateClusterSample(3, 7));
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[var(--r-sm)] border border-line bg-bg">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          tabIndex={0}
          data-cursor="none"
          aria-label="Decision boundary coordinate canvas. Click to add a point, or use Arrow keys to move crosshair, keys 1 to 3 to pick a class, and Enter to add a point."
          onFocus={() => setCanvasFocused(true)}
          onBlur={() => setCanvasFocused(false)}
          onClick={handleCanvasClick}
          onKeyDown={handleCanvasKeyDown}
          className="block aspect-[16/10] w-full cursor-crosshair"
        />
        <div className="pointer-events-none absolute top-3 right-3 rounded-full border border-line bg-bg/85 px-3 py-1 font-mono text-[0.68rem] text-text-dim tabular-nums">
          k = 5 &middot; {points.length} pts
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Active point class"
        >
          {CLASS_META.slice(0, classCount).map((cls) => {
            const selected = effectiveClass === cls.id;
            return (
              <button
                key={cls.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveClass(cls.id)}
                className={cn(
                  'inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs transition-colors',
                  selected
                    ? 'border-text bg-surface-2 text-text'
                    : 'border-line bg-bg text-text-dim hover:text-text',
                )}
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0"
                  style={{
                    backgroundColor: cls.hex,
                    borderRadius: cls.id === 0 ? '999px' : '1px',
                    clipPath: cls.id === 2 ? 'polygon(50% 0%, 100% 100%, 0% 100%)' : undefined,
                  }}
                />
                <span>
                  {cls.name} ({cls.keyHint})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={classCount === 2}
            onClick={() => handleSwitchClassCount(classCount === 3 ? 2 : 3)}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-xs text-text-dim transition-colors hover:border-accent/60 hover:text-text"
          >
            {classCount === 3 ? 'Use 2 classes' : 'Use 3 classes'}
          </button>
          <button
            type="button"
            onClick={() => {
              seedRef.current += 1;
              const next = generateRandomizedClusters(classCount, seedRef.current);
              setPoints(next);
              setStatusAnnouncement(
                `Generated ${next.length} sample points across ${classCount} classes.`,
              );
            }}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-xs text-text-dim transition-colors hover:border-accent/60 hover:text-text"
          >
            Random data
          </button>
          <button
            type="button"
            onClick={() => {
              setPoints([]);
              setStatusAnnouncement('Cleared all points from canvas.');
            }}
            className="inline-flex min-h-10 items-center rounded-full border border-line bg-bg px-3.5 py-1.5 font-mono text-xs text-text-dim transition-colors hover:border-danger/60 hover:text-text"
          >
            Reset
          </button>
        </div>
      </div>

      <div role="status" aria-live="polite" className="visually-hidden">
        {statusAnnouncement}
      </div>
    </div>
  );
}
