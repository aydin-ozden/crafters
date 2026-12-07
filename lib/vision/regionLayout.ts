import type { Rarity } from "@/lib/loot/engine";

export interface DetectionLayoutItem {
  label: string;
  rarity: Rarity;
}

export interface DetectedRegion extends DetectionLayoutItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  confidence: number;
}

const GRID_CELLS: { cx: number; cy: number }[] = [
  { cx: 0.24, cy: 0.28 },
  { cx: 0.74, cy: 0.24 },
  { cx: 0.5, cy: 0.5 },
  { cx: 0.22, cy: 0.72 },
  { cx: 0.76, cy: 0.7 },
  { cx: 0.5, cy: 0.86 },
];

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (Math.imul(31, hash) + input.charCodeAt(i)) | 0;
  }
  return hash >>> 0;
}

/**
 * Deterministic (seeded) placement of "detected component" rectangles over a camera
 * frame. This is a presentation-layer stand-in for real bounding-box object detection —
 * CRAFTERS does not run client-side CV — so results are stable per device rather than
 * derived from actual pixel analysis.
 */
export function layoutDetectionRegions(seed: number, items: DetectionLayoutItem[]): DetectedRegion[] {
  const rng = mulberry32(seed);
  const cellOrder = [...GRID_CELLS].sort(() => rng() - 0.5);

  return items.slice(0, GRID_CELLS.length).map((item, index) => {
    const cell = cellOrder[index % cellOrder.length];
    const w = 0.2 + rng() * 0.12;
    const h = 0.16 + rng() * 0.1;
    const jitterX = (rng() - 0.5) * 0.08;
    const jitterY = (rng() - 0.5) * 0.08;
    const x = Math.min(Math.max(cell.cx + jitterX - w / 2, 0.02), 1 - w - 0.02);
    const y = Math.min(Math.max(cell.cy + jitterY - h / 2, 0.02), 1 - h - 0.02);

    return {
      ...item,
      id: `${item.label}-${index}`,
      x,
      y,
      w,
      h,
      confidence: Number((0.68 + rng() * 0.28).toFixed(2)),
    };
  });
}
