import * as THREE from 'three';
import { Brush, Evaluator, SUBTRACTION } from 'three-bvh-csg';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CAR, wheelSpec } from './dims';
import { lerp, pchip } from './spline';

/* -------------------------------------------------------------------------- */
/*  Side profile / plan view tables (x measured from tail to nose, metres)     */
/* -------------------------------------------------------------------------- */

const STATIONS_X = [-2.29, -2.22, -2.05, -1.8, -1.45, -1.0, -0.5, 0.0, 0.5, 0.95, 1.35, 1.75, 2.05, 2.25, 2.33];
const HALF_WIDTH = [0.78, 0.86, 0.93, 0.97, 0.99, 0.97, 0.94, 0.93, 0.94, 0.96, 0.97, 0.95, 0.88, 0.7, 0.45];
const BOTTOM = [0.3, 0.24, 0.18, 0.14, 0.13, 0.13, 0.13, 0.13, 0.13, 0.13, 0.12, 0.11, 0.1, 0.1, 0.13];
const TOP = [0.86, 0.92, 0.99, 1.02, 1.01, 0.98, 0.93, 0.89, 0.85, 0.8, 0.72, 0.62, 0.52, 0.41, 0.28];

const zip = (ys: number[]) => STATIONS_X.map((x, i) => [x, ys[i]] as [number, number]);
export const halfWidthAt = pchip(zip(HALF_WIDTH));
export const bottomAt = pchip(zip(BOTTOM));
export const topAt = pchip(zip(TOP));

/** Greenhouse (cabin) tables. The first and last stations close the shape. */
const CABIN_X = [-1.32, -1.25, -1.1, -0.85, -0.55, -0.2, 0.15, 0.5, 0.8, 0.98, 1.04];
const CABIN_ROOF_MID = [0, 0.99, 1.03, 1.09, 1.13, 1.15, 1.13, 1.04, 0.92, 0.84, 0];
const CABIN_BASE_HALF = [0.45, 0.56, 0.66, 0.72, 0.75, 0.76, 0.75, 0.74, 0.69, 0.6, 0.45];

const cabinRoofRaw = pchip(CABIN_X.map((x, i) => [x, CABIN_ROOF_MID[i]] as [number, number]));
const cabinBaseHalf = pchip(CABIN_X.map((x, i) => [x, CABIN_BASE_HALF[i]] as [number, number]));
const cabinBaseY = (x: number) => topAt(x) - 0.06;
export const cabinRoofAt = (x: number) => {
  // the two end stations collapse onto the tub so the glass closes seamlessly
  const first = CABIN_X[0];
  const last = CABIN_X[CABIN_X.length - 1];
  if (x <= first || x >= last) return cabinBaseY(x) + 0.004;
  const edge = Math.min(x - first, last - x);
  if (edge < 0.07) {
    const base = cabinBaseY(x) + 0.004;
    const full = cabinRoofRaw(x < (first + last) / 2 ? CABIN_X[1] : CABIN_X[CABIN_X.length - 2]);
    const t = edge / 0.07;
    return lerp(base, Math.max(full, base), t * t * (3 - 2 * t));
  }
  return Math.max(cabinRoofRaw(x), cabinBaseY(x) + 0.004);
};

/* -------------------------------------------------------------------------- */
/*  Section builders                                                           */
/* -------------------------------------------------------------------------- */

const RING_SEGMENTS = 16;
const RING_K = 5;
export const RING_SAMPLES = RING_SEGMENTS * RING_K;

/** Front fenders rise above the hood centre line so the wheels fit under them. */
const fenderPeak = (x: number) =>
  0.15 * Math.exp(-0.5 * ((x - CAR.axleF) / 0.3) ** 2) + 0.03 * Math.exp(-0.5 * ((x - CAR.axleR) / 0.35) ** 2);

function tubControlPoints(x: number): THREE.Vector3[] {
  const w = halfWidthAt(x);
  const yb = bottomAt(x);
  const yt = topAt(x);
  const H = yt - yb;
  const sd = Math.min(0.075, 0.3 * H);
  const sh = yt - sd + fenderPeak(x);
  const yw = yb + (sh - yb) * 0.5;
  const e = Math.min(0.02, 0.08 * H);

  const right: Array<[number, number]> = [
    [0, yt],
    [0.38 * w, yt - Math.min(0.016, 0.05 * H)],
    [0.74 * w, sh + 0.2 * sd],
    [0.962 * w, sh - 0.1 * sd],
    [w, yw],
    [0.965 * w, yb + (yw - yb) * 0.36],
    [0.85 * w, yb + e],
    [0.5 * w, yb + 0.15 * e],
    [0, yb],
  ];
  const pts: THREE.Vector3[] = right.map(([z, y]) => new THREE.Vector3(x, y, z));
  for (let k = right.length - 2; k >= 1; k--) pts.push(new THREE.Vector3(x, right[k][1], -right[k][0]));
  return pts;
}

/** Sampled closed ring of the lower body at station x (top-centre first, +Z side first). */
export function tubRing(x: number): THREE.Vector3[] {
  const curve = new THREE.CatmullRomCurve3(tubControlPoints(x), true, 'centripetal');
  const out: THREE.Vector3[] = [];
  for (let j = 0; j < RING_SAMPLES; j++) out.push(curve.getPoint(j / RING_SAMPLES));
  return out;
}

const CABIN_SEGMENTS = 8;
const CABIN_K = 6;
export const CABIN_SAMPLES = CABIN_SEGMENTS * CABIN_K + 1;

/** Open section of the greenhouse, from the −Z base corner over the roof to the +Z base corner. */
export function cabinRing(x: number): THREE.Vector3[] {
  const wb = cabinBaseHalf(x);
  const y0 = cabinBaseY(x);
  const h = Math.max(0.004, cabinRoofAt(x) - y0);
  const half: Array<[number, number]> = [
    [wb, y0],
    [0.93 * wb, y0 + 0.38 * h],
    [0.72 * wb, y0 + 0.82 * h],
    [0.42 * wb, y0 + 0.985 * h],
  ];
  const pts: THREE.Vector3[] = [];
  for (const [z, y] of half) pts.push(new THREE.Vector3(x, y, -z));
  pts.push(new THREE.Vector3(x, y0 + h, 0));
  for (let k = half.length - 1; k >= 0; k--) pts.push(new THREE.Vector3(x, half[k][1], half[k][0]));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const out: THREE.Vector3[] = [];
  for (let j = 0; j < CABIN_SAMPLES; j++) out.push(curve.getPoint(j / (CABIN_SAMPLES - 1)));
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Geometry                                                                   */
/* -------------------------------------------------------------------------- */

function signedVolume(position: ArrayLike<number>, index: ArrayLike<number>): number {
  let v = 0;
  for (let t = 0; t < index.length; t += 3) {
    const a = index[t] * 3;
    const b = index[t + 1] * 3;
    const c = index[t + 2] * 3;
    const ax = position[a], ay = position[a + 1], az = position[a + 2];
    const bx = position[b], by = position[b + 1], bz = position[b + 2];
    const cx = position[c], cy = position[c + 1], cz = position[c + 2];
    v += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
  }
  return v / 6;
}

/** Lower body: a closed, watertight loft (so it can be boolean-cut for the wheel arches). */
function buildTub(): THREE.BufferGeometry {
  const N = 132;
  const S = RING_SAMPLES;
  const positions: number[] = [];
  const uvs: number[] = [];

  for (let i = 0; i < N; i++) {
    const x = lerp(CAR.tailX, CAR.noseX, i / (N - 1));
    const ring = tubRing(x);
    for (let j = 0; j < S; j++) {
      positions.push(ring[j].x, ring[j].y, ring[j].z);
      uvs.push(i / (N - 1), j / S);
    }
  }

  // Samples S/2 ± band hug the underside: those quads are the black sill / valance.
  // Selecting by sample index (not height) keeps the paint/trim boundary a clean line.
  const paint: number[] = [];
  const trim: number[] = [];
  const trimFrom = Math.round(S * 0.355);
  const trimTo = Math.round(S * 0.645);
  for (let i = 0; i < N - 1; i++) {
    for (let j = 0; j < S; j++) {
      const j1 = (j + 1) % S;
      const a = i * S + j;
      const b = i * S + j1;
      const c = (i + 1) * S + j1;
      const d = (i + 1) * S + j;
      const target = j >= trimFrom && j < trimTo ? trim : paint;
      target.push(a, b, c, a, c, d);
    }
  }

  // end caps (separate vertices so the tail face keeps a crisp edge)
  const addCap = (station: number, direction: 1 | -1) => {
    const base = positions.length / 3;
    let cx = 0, cy = 0, cz = 0;
    for (let j = 0; j < S; j++) {
      const p = (station * S + j) * 3;
      positions.push(positions[p], positions[p + 1], positions[p + 2]);
      uvs.push(0.5, 0.5);
      cx += positions[p]; cy += positions[p + 1]; cz += positions[p + 2];
    }
    positions.push(cx / S, cy / S, cz / S);
    uvs.push(0.5, 0.5);
    const centre = base + S;
    for (let j = 0; j < S; j++) {
      const j1 = (j + 1) % S;
      if (direction === 1) paint.push(centre, base + j, base + j1);
      else paint.push(centre, base + j1, base + j);
    }
  };
  addCap(0, -1);
  addCap(N - 1, 1);

  const index = [...paint, ...trim];
  if (signedVolume(positions, index) < 0) {
    for (let t = 0; t < index.length; t += 3) {
      const tmp = index[t + 1];
      index[t + 1] = index[t + 2];
      index[t + 2] = tmp;
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.addGroup(0, paint.length, 0);
  geometry.addGroup(paint.length, trim.length, 1);
  geometry.computeVertexNormals();
  return geometry;
}

/** Wheel-arch cutters: a "stadium" profile extruded across each wheel. */
function buildArchCutters(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const axle of ['front', 'rear'] as const) {
    const s = wheelSpec(axle);
    const R = s.radius + 0.052;
    const shape = new THREE.Shape();
    shape.moveTo(s.x - R, -0.25);
    shape.lineTo(s.x - R, s.radius);
    shape.absarc(s.x, s.radius, R, Math.PI, 0, true);
    shape.lineTo(s.x + R, -0.25);
    shape.lineTo(s.x - R, -0.25);

    const zIn = s.halfTrack - s.width / 2 - 0.04;
    const depth = 1.3 - zIn;
    const right = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 });
    right.translate(0, 0, zIn);
    const left = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 40 });
    left.translate(0, 0, -zIn - depth);
    parts.push(right, left);
  }
  // Cockpit pocket: scoops the lid out so the interior is visible through the glass.
  const pocket = new THREE.Shape();
  const pts: Array<[number, number]> = [
    [-0.95, -0.5], [-0.7, -0.66], [0.5, -0.66], [0.88, -0.52],
    [0.88, 0.52], [0.5, 0.66], [-0.7, 0.66], [-0.95, 0.5],
  ];
  pocket.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) pocket.lineTo(pts[i][0], pts[i][1]);
  pocket.closePath();
  const pocketGeo = new THREE.ExtrudeGeometry(pocket, { depth: 0.9, bevelEnabled: false });
  pocketGeo.rotateX(-Math.PI / 2); // shape (x, y) -> world (x, ·, -y); extrusion -> +Y
  pocketGeo.translate(0, COCKPIT_FLOOR, 0);
  parts.push(pocketGeo);

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

export const COCKPIT_FLOOR = 0.5;

function buildCabin(): THREE.BufferGeometry {
  const N = 90;
  const S = CABIN_SAMPLES;
  const x0 = CABIN_X[0];
  const x1 = CABIN_X[CABIN_X.length - 1];
  const positions: number[] = [];
  const uvs: number[] = [];

  for (let i = 0; i < N; i++) {
    const x = lerp(x0, x1, i / (N - 1));
    const ring = cabinRing(x);
    for (let j = 0; j < S; j++) {
      positions.push(ring[j].x, ring[j].y, ring[j].z);
      uvs.push(i / (N - 1), j / (S - 1));
    }
  }

  const glass: number[] = [];
  const paint: number[] = [];
  for (let i = 0; i < N - 1; i++) {
    const xm = lerp(x0, x1, (i + 0.5) / (N - 1));
    for (let j = 0; j < S - 1; j++) {
      const a = i * S + j;
      const b = i * S + j + 1;
      const c = (i + 1) * S + j + 1;
      const d = (i + 1) * S + j;

      const centre = j >= 12 && j < 37;
      const outer = j < 4 || j >= S - 1 - 4;
      let isPaint: boolean;
      if (xm > 0.93) isPaint = true; // cowl
      else if (xm > 0.12) isPaint = outer; // windscreen with A-pillars
      else if (xm > -0.6) isPaint = centre || j < 2 || j >= S - 3; // side windows, roof panel
      else if (xm > -0.82) isPaint = true; // roof tail + buttresses
      else isPaint = !centre; // rear window in the middle, buttresses outside

      (isPaint ? paint : glass).push(a, b, c, a, c, d);
    }
  }

  // Open surface: winding follows the same convention as the tub (tangent × x̂ points outward).
  const index = [...glass, ...paint];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.addGroup(0, glass.length, 0);
  geometry.addGroup(glass.length, paint.length, 1);
  geometry.computeVertexNormals();
  return geometry;
}

export type CarShell = {
  /** Lower body. Material slots: 0 paint, 1 black trim, 2 wheel-well. */
  body: THREE.BufferGeometry;
  /** Greenhouse. Material slots: 0 glass, 1 paint. */
  cabin: THREE.BufferGeometry;
};

let cached: CarShell | null = null;

export function buildCarShell(): CarShell {
  if (cached) return cached;

  const tub = buildTub();
  const cutters = buildArchCutters();

  const evaluator = new Evaluator();
  evaluator.useGroups = true;
  const a = new Brush(tub, [new THREE.MeshBasicMaterial(), new THREE.MeshBasicMaterial()]);
  const b = new Brush(cutters, new THREE.MeshBasicMaterial());
  a.updateMatrixWorld();
  b.updateMatrixWorld();
  const result = evaluator.evaluate(a, b, SUBTRACTION);

  const body = result.geometry;
  tub.dispose();
  cutters.dispose();

  cached = { body, cabin: buildCabin() };
  return cached;
}

/** True when a point of the loft lies inside a wheel-arch cutter (used to trim construction lines). */
export function insideArch(x: number, y: number, z: number): boolean {
  for (const axle of ['front', 'rear'] as const) {
    const s = wheelSpec(axle);
    const R = s.radius + 0.052;
    const zIn = s.halfTrack - s.width / 2 - 0.04;
    if (Math.abs(z) < zIn) continue;
    const dx = x - s.x;
    if (Math.abs(dx) > R) continue;
    if (y < s.radius + Math.sqrt(R * R - dx * dx)) return true;
  }
  return false;
}

export const CABIN_RANGE = [CABIN_X[0], CABIN_X[CABIN_X.length - 1]] as const;
