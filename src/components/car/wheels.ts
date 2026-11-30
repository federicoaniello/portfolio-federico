import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Wheel parts. Local frame: the axle runs along +Z (outboard), wheel centre at the origin.
 */

export type WheelDesign = 'star' | 'twin' | 'mesh' | 'aero';

const TAU = Math.PI * 2;

function lathe(points: Array<[number, number]>, segments = 96): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(
    points.map(([r, a]) => new THREE.Vector2(r, a)),
    segments,
  );
  g.rotateX(Math.PI / 2); // lathe axis (Y) -> wheel axis (Z)
  return g;
}

/* ------------------------------- tyre ------------------------------------ */

export function tireGeometry(R: number, W: number, rimR: number): THREE.BufferGeometry {
  const h = W / 2;
  const span = R - rimR;

  // Sidewall control points (inner bead -> shoulder) on the inboard side; mirrored for outboard.
  const side: Array<[number, number]> = [
    [rimR - 0.003, -h * 0.78],
    [rimR + 0.01, -h * 0.9],
    [rimR + span * 0.25, -h * 0.985],
    [rimR + span * 0.6, -h * 1.0],
    [R - 0.026, -h * 0.93],
    [R - 0.009, -h * 0.82],
    [R - 0.002, -h * 0.7],
  ];
  const curve = new THREE.SplineCurve(side.map(([r, a]) => new THREE.Vector2(r, a)));
  const sw = curve.getPoints(28).map((p) => [p.x, p.y] as [number, number]);

  // Tread with three circumferential grooves.
  const tread: Array<[number, number]> = [];
  const steps = 40;
  for (let i = 1; i < steps; i++) {
    const a = -h * 0.7 + (h * 1.4 * i) / steps;
    const rel = a / h;
    const groove = [-0.36, 0, 0.36].some((c) => Math.abs(rel - c) < 0.045);
    tread.push([R - (groove ? 0.0045 : 0), a]);
  }

  const mirrored = [...sw].reverse().map(([r, a]) => [r, -a] as [number, number]);
  return lathe([...sw, ...tread, ...mirrored], 120);
}

/* ------------------------------- rim ------------------------------------- */

/** Barrel + outer lip. */
export function rimBarrelGeometry(rimR: number, width: number): THREE.BufferGeometry {
  const h = width / 2;
  return lathe(
    [
      [rimR - 0.05, -h * 0.8],
      [rimR - 0.026, -h * 0.5],
      [rimR - 0.022, h * 0.35],
      [rimR - 0.014, h * 0.82],
      [rimR - 0.004, h * 0.95],
      [rimR + 0.01, h * 0.97],
      [rimR + 0.014, h * 0.9],
      [rimR + 0.008, h * 0.82],
    ],
    96,
  );
}

function bar(r0: number, a0: number, r1: number, a1: number, w0: number, w1: number): THREE.Shape {
  const p0 = new THREE.Vector2(Math.cos(a0) * r0, Math.sin(a0) * r0);
  const p1 = new THREE.Vector2(Math.cos(a1) * r1, Math.sin(a1) * r1);
  const dir = p1.clone().sub(p0).normalize();
  const n = new THREE.Vector2(-dir.y, dir.x);
  const s = new THREE.Shape();
  s.moveTo(p0.x + (n.x * w0) / 2, p0.y + (n.y * w0) / 2);
  s.lineTo(p1.x + (n.x * w1) / 2, p1.y + (n.y * w1) / 2);
  s.lineTo(p1.x - (n.x * w1) / 2, p1.y - (n.y * w1) / 2);
  s.lineTo(p0.x - (n.x * w0) / 2, p0.y - (n.y * w0) / 2);
  s.closePath();
  return s;
}

function ring(rOuter: number, rInner: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOuter, 0, TAU, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rInner, 0, TAU, true);
  s.holes.push(hole);
  return s;
}

function extrude(shapes: THREE.Shape[], depth: number, bevel = 0.0025): THREE.BufferGeometry {
  return new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 20,
  });
}

/** Face of the wheel (spokes / disc), positioned at the recessed plane. */
export function rimFaceGeometry(design: WheelDesign, rimR: number, faceZ: number): THREE.BufferGeometry {
  const outer = rimR - 0.012;
  const shapes: THREE.Shape[] = [ring(outer + 0.006, outer - 0.022)];

  if (design === 'star') {
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * TAU;
      shapes.push(bar(0.035, t, 0.15, t, 0.062, 0.046));
      shapes.push(bar(0.135, t, outer, t + 0.21, 0.044, 0.034));
      shapes.push(bar(0.135, t, outer, t - 0.21, 0.044, 0.034));
    }
  } else if (design === 'twin') {
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * TAU;
      shapes.push(bar(0.04, t - 0.12, outer, t - 0.075, 0.034, 0.028));
      shapes.push(bar(0.04, t + 0.12, outer, t + 0.075, 0.034, 0.028));
    }
    shapes.push(ring(0.07, 0.05));
  } else if (design === 'mesh') {
    const n = 15;
    for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU;
      shapes.push(bar(0.07, t, outer, t + 0.46, 0.019, 0.016));
      shapes.push(bar(0.07, t, outer, t - 0.46, 0.019, 0.016));
    }
    shapes.push(ring(0.082, 0.05));
    shapes.push(ring(0.158, 0.148));
  } else {
    // aero disc: solid face with slanted vents
    const disc = new THREE.Shape();
    disc.absarc(0, 0, outer, 0, TAU, false);
    const slots = 14;
    for (let k = 0; k < slots; k++) {
      const t = (k / slots) * TAU;
      const s = bar(0.125, t, 0.205, t + 0.2, 0.034, 0.03);
      const hole = new THREE.Path(s.getPoints());
      disc.holes.push(hole);
    }
    shapes.splice(0, 1, disc);
  }

  const g = extrude(shapes, 0.022);
  g.translate(0, 0, faceZ);
  return g;
}

/** Centre cap + fixings. */
export function hubGeometry(design: WheelDesign, faceZ: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  if (design === 'aero') {
    const nut = new THREE.CylinderGeometry(0.04, 0.04, 0.022, 6);
    nut.rotateX(Math.PI / 2);
    nut.translate(0, 0, faceZ + 0.03);
    const cap = new THREE.CylinderGeometry(0.075, 0.08, 0.02, 40);
    cap.rotateX(Math.PI / 2);
    cap.translate(0, 0, faceZ + 0.016);
    parts.push(nut, cap);
  } else {
    const cap = new THREE.CylinderGeometry(0.046, 0.052, 0.028, 40);
    cap.rotateX(Math.PI / 2);
    cap.translate(0, 0, faceZ + 0.02);
    parts.push(cap);
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * TAU + Math.PI / 5;
      const lug = new THREE.CylinderGeometry(0.0085, 0.0085, 0.012, 6);
      lug.rotateX(Math.PI / 2);
      lug.translate(Math.cos(t) * 0.07, Math.sin(t) * 0.07, faceZ + 0.026);
      parts.push(lug);
    }
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/* ------------------------------- brakes ---------------------------------- */

export function discGeometry(rimR: number): THREE.BufferGeometry {
  const r = rimR - 0.058;
  const disc = new THREE.CylinderGeometry(r, r, 0.03, 72, 1);
  disc.rotateX(Math.PI / 2);
  disc.translate(0, 0, 0.008);
  const hat = new THREE.CylinderGeometry(0.1, 0.11, 0.05, 40);
  hat.rotateX(Math.PI / 2);
  hat.translate(0, 0, 0.0);
  const merged = mergeGeometries([disc, hat], false);
  disc.dispose();
  hat.dispose();
  return merged;
}

/** Brake caliper: an arc-shaped block hugging the disc, centred at angle `centre` (radians). */
export function caliperGeometry(rimR: number, centre: number): THREE.BufferGeometry {
  const r1 = rimR - 0.044;
  const r0 = r1 - 0.052;
  const half = 0.5;
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, centre - half, centre + half, false);
  s.absarc(0, 0, r0, centre + half, centre - half, true);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.07,
    bevelEnabled: true,
    bevelSize: 0.007,
    bevelThickness: 0.007,
    bevelSegments: 3,
    curveSegments: 20,
  });
  g.translate(0, 0, -0.027);
  return g;
}
