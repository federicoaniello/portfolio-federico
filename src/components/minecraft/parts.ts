import * as THREE from 'three';

/*
 * The player is built from six boxes, textured from one 64x64 atlas in the standard Minecraft skin
 * layout. Everything is in skin pixels (1 px = 1/16 block); the stage scales the whole group.
 * The character faces +z, so its right side is the -x face.
 */

export const ATLAS = 64;

export type PartId = 'head' | 'body' | 'rArm' | 'lArm' | 'rLeg' | 'lLeg';
export type Face = 'top' | 'bottom' | 'right' | 'front' | 'left' | 'back';
export type Rect = { x: number; y: number; w: number; h: number };

type PartGeom = {
  /** width, height, depth */
  size: readonly [number, number, number];
  /** atlas origin (u, v) */
  origin: readonly [number, number];
  /** box centre */
  center: readonly [number, number, number];
  /** joint the part swings around */
  pivot: readonly [number, number, number];
};

export const PART: Record<PartId, PartGeom> = {
  head: { size: [8, 8, 8], origin: [0, 0], center: [0, 28, 0], pivot: [0, 24, 0] },
  body: { size: [8, 12, 4], origin: [16, 16], center: [0, 18, 0], pivot: [0, 18, 0] },
  rArm: { size: [4, 12, 4], origin: [40, 16], center: [-6, 18, 0], pivot: [-6, 22, 0] },
  lArm: { size: [4, 12, 4], origin: [32, 48], center: [6, 18, 0], pivot: [6, 22, 0] },
  rLeg: { size: [4, 12, 4], origin: [0, 16], center: [-2, 6, 0], pivot: [-2, 12, 0] },
  lLeg: { size: [4, 12, 4], origin: [16, 48], center: [2, 6, 0], pivot: [2, 12, 0] },
};

export const PART_IDS = Object.keys(PART) as PartId[];

export function faceRects(part: PartId): Record<Face, Rect> {
  const {
    size: [w, h, d],
    origin: [u, v],
  } = PART[part];
  return {
    top: { x: u + d, y: v, w, h: d },
    bottom: { x: u + d + w, y: v, w, h: d },
    right: { x: u, y: v + d, w: d, h },
    front: { x: u + d, y: v + d, w, h },
    left: { x: u + d + w, y: v + d, w: d, h },
    back: { x: u + d + w + d, y: v + d, w, h },
  };
}

/** BoxGeometry emits its faces in this order (+x, -x, +y, -y, +z, -z). */
const FACE_ORDER: Face[] = ['left', 'right', 'top', 'bottom', 'front', 'back'];

const cache = new Map<string, THREE.BufferGeometry>();

/**
 * A box (optionally inflated, for armour) whose UVs address the part's atlas region. Geometries are
 * shared module-wide: they are tiny and never change.
 */
export function partGeometry(part: PartId, inflate = 0): THREE.BufferGeometry {
  const key = `${part}:${inflate}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const [w, h, d] = PART[part].size;
  const g = new THREE.BoxGeometry(w + inflate * 2, h + inflate * 2, d + inflate * 2);
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  const rects = faceRects(part);
  const eps = 0.01; // keep samples away from neighbouring texels

  FACE_ORDER.forEach((face, i) => {
    const r = rects[face];
    const u0 = (r.x + eps) / ATLAS;
    const u1 = (r.x + r.w - eps) / ATLAS;
    const vTop = 1 - (r.y + eps) / ATLAS;
    const vBot = 1 - (r.y + r.h - eps) / ATLAS;
    const o = i * 4;
    uv.setXY(o, u0, vTop); // top-left
    uv.setXY(o + 1, u1, vTop); // top-right
    uv.setXY(o + 2, u0, vBot); // bottom-left
    uv.setXY(o + 3, u1, vBot); // bottom-right
  });
  uv.needsUpdate = true;
  cache.set(key, g);
  return g;
}
