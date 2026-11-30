import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { topAt } from './body';

/**
 * Aerodynamic add-ons. Every builder returns geometry grouped by material kind:
 *  - carbon: exposed carbon fibre
 *  - paint:  body-coloured parts
 */
export type AeroKit = { carbon?: THREE.BufferGeometry; paint?: THREE.BufferGeometry };

const merge = (parts: THREE.BufferGeometry[]): THREE.BufferGeometry | undefined => {
  if (!parts.length) return undefined;
  const m = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)), false);
  parts.forEach((p) => p.dispose());
  return m;
};

/** NACA-style cambered aerofoil, leading edge toward +X, convex side down (downforce). */
function airfoil(chord: number, thickness: number, camber: number, span: number, pitch: number): THREE.BufferGeometry {
  const N = 28;
  const upper: Array<[number, number]> = [];
  const lower: Array<[number, number]> = [];
  for (let i = 0; i <= N; i++) {
    const u = (1 - Math.cos((i / N) * Math.PI)) / 2;
    const yt = 5 * thickness * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4);
    const yc = -camber * 4 * u * (1 - u);
    const x = chord * (0.5 - u);
    upper.push([x, (yc + yt) * chord]);
    lower.push([x, (yc - yt) * chord]);
  }
  const s = new THREE.Shape();
  s.moveTo(upper[0][0], upper[0][1]);
  for (let i = 1; i <= N; i++) s.lineTo(upper[i][0], upper[i][1]);
  for (let i = N; i >= 0; i--) s.lineTo(lower[i][0], lower[i][1]);
  const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -span / 2);
  g.rotateZ(-pitch); // trailing edge raised
  return g;
}

function plate(w: number, h: number, depth: number, round = 0.03): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const r = Math.min(round, w / 2, h / 2);
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.003,
    bevelThickness: 0.003,
    bevelSegments: 2,
    curveSegments: 8,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** Flat plan-view piece (shape in X/Z) with vertical thickness, sitting at height y. */
function planPiece(shape: THREE.Shape, thickness: number, y: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.003,
    bevelSegments: 2,
    curveSegments: 14,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

function swanNeck(z: number, from: THREE.Vector3, to: THREE.Vector3, radius = 0.014): THREE.BufferGeometry {
  const mid = new THREE.Vector3((from.x + to.x) / 2 + 0.05, (from.y + to.y) / 2 - 0.02, z);
  const curve = new THREE.CatmullRomCurve3([from.clone().setZ(z), mid, to.clone().setZ(z)]);
  return new THREE.TubeGeometry(curve, 18, radius, 10, false);
}

/* ------------------------------ rear wings ------------------------------- */

export function ducktail(): AeroKit {
  const width = 0.58;
  const xs: number[] = [];
  for (let i = 0; i <= 16; i++) xs.push(-2.0 - (i / 16) * 0.292);
  const kick = (x: number) => 0.062 * Math.pow((-2.0 - x) / 0.292, 1.7);
  const s = new THREE.Shape();
  xs.forEach((x, i) => {
    const y = topAt(x) + 0.012 + kick(x);
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  });
  for (let i = xs.length - 1; i >= 0; i--) s.lineTo(xs[i], topAt(xs[i]) - 0.05);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: width * 2,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 3,
    curveSegments: 4,
  });
  g.translate(0, 0, -width);
  return { paint: g };
}

export function gtWing(): AeroKit {
  const cx = -2.14;
  const cy = 1.1;
  const span = 1.66;
  const carbon: THREE.BufferGeometry[] = [];
  const paint: THREE.BufferGeometry[] = [];

  const main = airfoil(0.34, 0.07, 0.075, span, 0.14);
  main.translate(cx, cy, 0);
  carbon.push(main);

  for (const z of [-0.4, 0.4]) {
    carbon.push(swanNeck(z, new THREE.Vector3(-1.98, topAt(-1.98) - 0.02, 0), new THREE.Vector3(cx + 0.02, cy - 0.025, 0)));
  }
  for (const side of [-1, 1]) {
    const p = plate(0.4, 0.2, 0.012, 0.05);
        p.translate(cx - 0.01, cy + 0.015, (side * span) / 2);
    paint.push(p);
  }
  return { carbon: merge(carbon), paint: merge(paint) };
}

export function raceWing(): AeroKit {
  const cx = -2.1;
  const cy = 1.2;
  const span = 1.86;
  const carbon: THREE.BufferGeometry[] = [];
  const paint: THREE.BufferGeometry[] = [];

  const main = airfoil(0.44, 0.065, 0.09, span, 0.1);
  main.translate(cx, cy, 0);
  const flap = airfoil(0.22, 0.05, 0.1, span, 0.42);
  flap.translate(cx - 0.3, cy + 0.085, 0);
  carbon.push(main, flap);

  for (const z of [-0.5, 0.5]) {
    const strut = new THREE.CylinderGeometry(0.014, 0.02, cy - topAt(-2.02) + 0.04, 10);
    strut.translate(-2.02 - 0.05, (cy + topAt(-2.02)) / 2 - 0.02, z);
    carbon.push(strut);
  }
  const centre = new THREE.CylinderGeometry(0.012, 0.016, cy - topAt(-2.02) + 0.04, 10);
  centre.translate(-2.07, (cy + topAt(-2.02)) / 2 - 0.02, 0);
  carbon.push(centre);

  for (const side of [-1, 1]) {
    const p = plate(0.62, 0.34, 0.014, 0.06);
        p.translate(cx - 0.12, cy + 0.04, (side * span) / 2);
    paint.push(p);
    // louvres
    for (let k = 0; k < 3; k++) {
      const l = plate(0.2, 0.012, 0.018, 0.004);
            l.translate(cx - 0.05 - k * 0.1, cy + 0.14, (side * span) / 2 + side * 0.004);
      carbon.push(l);
    }
  }
  return { carbon: merge(carbon), paint: merge(paint) };
}

/* ------------------------------ front aero ------------------------------- */

function splitterShape(reach: number, halfWidth: number): THREE.Shape {
  const s = new THREE.Shape();
  const x0 = 1.78;
  s.moveTo(x0, -halfWidth + 0.04);
  s.lineTo(2.05, -halfWidth);
  s.quadraticCurveTo(reach - 0.06, -halfWidth + 0.02, reach, -0.46);
  s.lineTo(reach + 0.03, -0.2);
  s.lineTo(reach + 0.03, 0.2);
  s.lineTo(reach, 0.46);
  s.quadraticCurveTo(reach - 0.06, halfWidth - 0.02, 2.05, halfWidth);
  s.lineTo(x0, halfWidth - 0.04);
  s.closePath();
  return s;
}

export function sportFront(): AeroKit {
  const carbon: THREE.BufferGeometry[] = [];
  carbon.push(planPiece(splitterShape(2.47, 0.9), 0.016, 0.084));
  // side blades
  for (const side of [-1, 1]) {
    const blade = plate(1.5, 0.045, 0.012, 0.01);
    blade.translate(-0.1, 0.12, side * 0.835);
    carbon.push(blade);
  }
  return { carbon: merge(carbon) };
}

export function trackFront(): AeroKit {
  const carbon: THREE.BufferGeometry[] = [];
  const paint: THREE.BufferGeometry[] = [];
  carbon.push(planPiece(splitterShape(2.58, 0.96), 0.02, 0.078));

  for (const side of [-1, 1]) {
    // end-plate fences
    const fence = plate(0.34, 0.07, 0.012, 0.015);
    fence.translate(2.18, 0.12, side * 0.95);
    carbon.push(fence);
    // canards
    for (let k = 0; k < 2; k++) {
      const c = plate(0.2, 0.07, 0.01, 0.012);
      c.rotateX(0.5);
      c.rotateY(-side * 0.3);
      c.translate(1.98 - k * 0.03, 0.27 + k * 0.1, side * (0.82 - k * 0.02));
      carbon.push(c);
    }
    // long side blades
    const blade = plate(1.7, 0.07, 0.014, 0.012);
    blade.translate(-0.1, 0.115, side * 0.845);
    carbon.push(blade);
  }

  // rear diffuser fins
  const base = plate(0.28, 0.012, 1.0, 0.005);
  base.translate(-2.17, 0.15, 0);
  carbon.push(base);
  for (let k = -3; k <= 3; k++) {
    const fin = plate(0.34, 0.15, 0.012, 0.01);
    fin.translate(-2.2, 0.215, k * 0.16);
    carbon.push(fin);
  }
  return { carbon: merge(carbon), paint: merge(paint) };
}
