export type LabClassId = 0 | 1 | 2;

export interface LabeledPoint {
  x: number; // normalized [0, 1]
  y: number; // normalized [0, 1]
  label: LabClassId;
}

export interface ClassificationResult {
  predicted: LabClassId;
  confidence: number; // [0, 1]
}

/**
 * Distance-weighted k-nearest-neighbor classifier operating in normalized [0, 1]^2 space.
 * Pure, deterministic, zero network dependencies.
 */
export function classifyKnn(
  points: readonly LabeledPoint[],
  qx: number,
  qy: number,
  k = 5,
): ClassificationResult {
  if (points.length === 0) {
    return { predicted: 0, confidence: 0 };
  }

  const neighborCount = Math.min(Math.max(1, k), points.length);
  const scored = points
    .map((pt) => {
      const dx = qx - pt.x;
      const dy = qy - pt.y;
      return { label: pt.label, distSq: dx * dx + dy * dy };
    })
    .sort((a, b) => a.distSq - b.distSq)
    .slice(0, neighborCount);

  const weights: [number, number, number] = [0, 0, 0];
  let totalWeight = 0;

  for (const neighbor of scored) {
    if (neighbor.distSq < 1e-8) {
      return { predicted: neighbor.label, confidence: 1 };
    }
    const w = 1 / (neighbor.distSq + 1e-4);
    weights[neighbor.label] += w;
    totalWeight += w;
  }

  let bestLabel: LabClassId = 0;
  let bestWeight = weights[0];
  if (weights[1] > bestWeight) {
    bestLabel = 1;
    bestWeight = weights[1];
  }
  if (weights[2] > bestWeight) {
    bestLabel = 2;
    bestWeight = weights[2];
  }

  return {
    predicted: bestLabel,
    confidence: totalWeight > 0 ? bestWeight / totalWeight : 0,
  };
}

/**
 * Generates deterministic or seeded sample points across 2 or 3 separable clusters.
 */
export function generateClusterSample(classes: 2 | 3 = 3, perClass = 7): LabeledPoint[] {
  const centers: Array<{ cx: number; cy: number; label: LabClassId }> = [
    { cx: 0.28, cy: 0.34, label: 0 },
    { cx: 0.72, cy: 0.66, label: 1 },
    { cx: 0.68, cy: 0.25, label: 2 },
  ];

  const activeCenters = centers.slice(0, classes);
  const result: LabeledPoint[] = [];

  for (const center of activeCenters) {
    for (let i = 0; i < perClass; i++) {
      const angle = (i / perClass) * Math.PI * 2 + center.label * 0.7;
      const radius = 0.06 + ((i * 37) % 10) * 0.012;
      const x = Math.min(0.94, Math.max(0.06, center.cx + Math.cos(angle) * radius));
      const y = Math.min(0.94, Math.max(0.06, center.cy + Math.sin(angle) * radius));
      result.push({ x, y, label: center.label });
    }
  }

  return result;
}
