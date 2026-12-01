'use client';

import { useMemo } from 'react';
import { tonesFor, type MaterialId, type Slot, type Tones } from './data';

/*
 * Item icons are drawn from silhouettes: each row is `[y, x0, x1, x0, x1, ...]` (inclusive spans).
 * Outline and bevel shading are derived from the silhouette, so every material tints the same shape.
 */
type Spans = ReadonlyArray<readonly number[]>;

const SHAPES: Record<Slot, Spans> = {
  head: [
    [3, 5, 10],
    [4, 3, 12],
    [5, 2, 13],
    [6, 2, 13],
    [7, 2, 13],
    [8, 2, 13],
    [9, 2, 13],
    [10, 2, 4, 11, 13],
    [11, 2, 4, 11, 13],
    [12, 2, 4, 11, 13],
  ],
  chest: [
    [2, 2, 5, 10, 13],
    [3, 1, 6, 9, 14],
    [4, 1, 14],
    [5, 1, 14],
    [6, 1, 14],
    [7, 1, 2, 4, 11, 13, 14],
    [8, 1, 2, 4, 11, 13, 14],
    [9, 1, 2, 4, 11, 13, 14],
    [10, 1, 2, 4, 11, 13, 14],
    [11, 4, 11],
    [12, 4, 11],
    [13, 4, 11],
  ],
  legs: [
    [2, 3, 12],
    [3, 3, 12],
    [4, 3, 12],
    [5, 3, 12],
    [6, 3, 6, 9, 12],
    [7, 3, 6, 9, 12],
    [8, 3, 6, 9, 12],
    [9, 3, 6, 9, 12],
    [10, 3, 6, 9, 12],
    [11, 3, 6, 9, 12],
    [12, 3, 6, 9, 12],
    [13, 3, 6, 9, 12],
  ],
  feet: [
    [3, 2, 5, 10, 13],
    [4, 2, 5, 10, 13],
    [5, 2, 5, 10, 13],
    [6, 2, 5, 10, 13],
    [7, 2, 5, 10, 13],
    [8, 1, 5, 10, 14],
    [9, 0, 5, 10, 15],
    [10, 0, 5, 10, 15],
    [11, 0, 5, 10, 15],
  ],
};

/** The 9x9 armour icon of the in-game HUD. */
const HUD: Spans = [
  [0, 1, 3, 5, 7],
  [1, 0, 8],
  [2, 0, 8],
  [3, 1, 7],
  [4, 1, 7],
  [5, 1, 7],
  [6, 1, 7],
  [7, 1, 7],
  [8, 2, 6],
];

type Cell = { x: number; y: number; w: number; fill: string };

function maskOf(spans: Spans, size: number): boolean[][] {
  const m = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  for (const [y, ...xs] of spans) {
    for (let k = 0; k < xs.length; k += 2) for (let x = xs[k]; x <= xs[k + 1]; x++) m[y][x] = true;
  }
  return m;
}

/** Shade a silhouette (outline, bevel) and merge same-coloured runs into rects. */
function render(spans: Spans, size: number, colour: (key: keyof Tones, x: number, y: number) => string | null): Cell[] {
  const m = maskOf(spans, size);
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= size || y >= size ? false : m[y][x]);
  const edge = (x: number, y: number) => at(x, y) && (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1));

  const cells: Cell[] = [];
  for (let y = 0; y < size; y++) {
    let run: Cell | null = null;
    for (let x = 0; x < size; x++) {
      let fill: string | null = null;
      if (m[y][x]) {
        let key: keyof Tones;
        if (edge(x, y)) key = 'o';
        else {
          const t = edge(x, y - 1);
          const l = edge(x - 1, y);
          key = t && l ? 'h' : t || l ? 'l' : edge(x, y + 1) || edge(x + 1, y) ? 'd' : 'b';
        }
        fill = colour(key, x, y);
      }
      if (fill && run && run.fill === fill) run.w++;
      else {
        if (run) cells.push(run);
        run = fill ? { x, y, w: 1, fill } : null;
      }
    }
    if (run) cells.push(run);
  }
  return cells;
}

function Cells({ cells }: { cells: Cell[] }) {
  return (
    <>
      {cells.map((c) => (
        <rect key={`${c.x},${c.y}`} x={c.x} y={c.y} width={c.w} height={1} fill={c.fill} />
      ))}
    </>
  );
}

/** A slot's item, tinted for a material. `material = null` draws the empty-slot silhouette. */
export function ItemIcon({ slot, material, dye }: { slot: Slot; material: MaterialId | null; dye?: string }) {
  const cells = useMemo(() => {
    if (!material) return render(SHAPES[slot], 16, () => 'var(--px-line)');
    const tones = tonesFor(material, dye);
    return render(SHAPES[slot], 16, (key) => tones[key]);
  }, [slot, material, dye]);

  return (
    <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" className="block size-full" opacity={material ? 1 : 0.4}>
      <Cells cells={cells} />
    </svg>
  );
}

const HUD_TONES: Tones = { o: 'var(--px-line)', d: '#8c8c90', b: '#c6c6ca', l: '#e6e6ea', h: '#ffffff' };

/** The row of ten armour icons (two points each, halves allowed). */
export function ArmorPoints({ points, label }: { points: number; label: string }) {
  const icons = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const filled = points - i * 2; // 2 = full, 1 = half, <=0 = empty
        return render(HUD, 9, (key, x) => {
          if (key === 'o') return HUD_TONES.o;
          if (filled >= 2 || (filled === 1 && x <= 4)) return HUD_TONES[key];
          return 'transparent';
        });
      }),
    [points],
  );

  return (
    <div role="img" aria-label={label} className="flex gap-1">
      {icons.map((cells, i) => (
        <svg key={i} viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true" className="block aspect-square w-0 min-w-0 flex-1">
          <Cells cells={cells} />
        </svg>
      ))}
    </div>
  );
}
