'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  buildCarShell,
  CABIN_RANGE,
  CABIN_SAMPLES,
  cabinRing,
  insideArch,
  tubRing,
} from './body';
import { CAR, wheelSpec } from './dims';
import { lerp } from './spline';

/**
 * "Lines plan" of the FA-01: station sections and buttock lines of the loft, drawn as an
 * engineering illustration with hidden-line removal. Cheap (one draw call per colour).
 */

type Seg = { a: THREE.Vector3; b: THREE.Vector3 };

function polyline(pts: THREE.Vector3[], closed: boolean, out: Seg[], skip?: (p: THREE.Vector3) => boolean) {
  const n = pts.length;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    if (skip && (skip(a) || skip(b))) continue;
    out.push({ a, b });
  }
}

function toPositions(segs: Seg[]): Float32Array {
  const sorted = [...segs].sort((p, q) => p.a.x + p.b.x - (q.a.x + q.b.x));
  const arr = new Float32Array(sorted.length * 6);
  sorted.forEach((s, i) => {
    arr.set([s.a.x, s.a.y, s.a.z, s.b.x, s.b.y, s.b.z], i * 6);
  });
  return arr;
}

function buildLines() {
  const body: Seg[] = [];
  const wheels: Seg[] = [];
  const skipArch = (p: THREE.Vector3) => insideArch(p.x, p.y, p.z);

  // lower body: station sections
  for (let x = CAR.tailX; x <= CAR.noseX - 0.02; x += 0.115) polyline(tubRing(x), true, body, skipArch);
  // lower body: buttock lines
  const stations: THREE.Vector3[][] = [];
  for (let i = 0; i <= 120; i++) stations.push(tubRing(lerp(CAR.tailX, CAR.noseX, i / 120)));
  const longitudinal = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75];
  for (const j of longitudinal) polyline(stations.map((s) => s[j]), false, body, skipArch);

  // greenhouse
  const [c0, c1] = CABIN_RANGE;
  for (let x = c0 + 0.05; x <= c1 - 0.03; x += 0.13) polyline(cabinRing(x), false, body);
  const cabin: THREE.Vector3[][] = [];
  for (let i = 0; i <= 60; i++) cabin.push(cabinRing(lerp(c0, c1, i / 60)));
  for (let j = 0; j < CABIN_SAMPLES; j += 6) polyline(cabin.map((s) => s[j]), false, body);

  // wheels
  for (const axle of ['front', 'rear'] as const) {
    const s = wheelSpec(axle);
    for (const side of [1, -1]) {
      const zOut = side * (s.halfTrack + s.width / 2);
      const zIn = side * (s.halfTrack - s.width / 2);
      const circle = (r: number, z: number, n = 64) => {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          pts.push(new THREE.Vector3(s.x + Math.cos(a) * r, s.radius + Math.sin(a) * r, z));
        }
        polyline(pts, true, wheels);
      };
      circle(s.radius, zOut);
      circle(s.radius, zIn);
      circle(s.rimRadius, zOut);
      circle(s.rimRadius - 0.04, zOut, 48);
      circle(0.06, zOut, 24);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + 0.3;
        wheels.push({
          a: new THREE.Vector3(s.x + Math.cos(a) * 0.06, s.radius + Math.sin(a) * 0.06, zOut),
          b: new THREE.Vector3(s.x + Math.cos(a) * (s.rimRadius - 0.04), s.radius + Math.sin(a) * (s.rimRadius - 0.04), zOut),
        });
      }
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        wheels.push({
          a: new THREE.Vector3(s.x + Math.cos(a) * s.radius, s.radius + Math.sin(a) * s.radius, zOut),
          b: new THREE.Vector3(s.x + Math.cos(a) * s.radius, s.radius + Math.sin(a) * s.radius, zIn),
        });
      }
    }
  }

  // ground line
  body.push({ a: new THREE.Vector3(-3.4, 0, 0), b: new THREE.Vector3(3.4, 0, 0) });

  return { body: toPositions(body), wheels: toPositions(wheels) };
}

function Drawing({ ink, accent, reducedMotion }: { ink: string; accent: string; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const clock = useRef(0);

  const { shell, lines } = useMemo(() => ({ shell: buildCarShell(), lines: buildLines() }), []);
  const geos = useMemo(() => {
    const mk = (pos: Float32Array) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      return g;
    };
    return { body: mk(lines.body), wheels: mk(lines.wheels) };
  }, [lines]);

  const occluder = useMemo(
    () => new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5 }),
    [],
  );

  useEffect(() => {
    if (reducedMotion) {
      geos.body.setDrawRange(0, Infinity);
      geos.wheels.setDrawRange(0, Infinity);
    }
  }, [reducedMotion, geos]);

  useFrame((state, dt) => {
    clock.current += dt;
    const t = clock.current;
    const g = group.current;
    if (g) {
      const aspect = state.size.width / state.size.height;
      g.scale.setScalar(THREE.MathUtils.clamp(aspect / 2.6, 0.42, 1));
      if (!reducedMotion) {
        const target = -0.62 + Math.sin(t * 0.16) * 0.55 + state.pointer.x * 0.18;
        g.rotation.y += (target - g.rotation.y) * (1 - Math.exp(-dt * 3));
      } else {
        g.rotation.y = -0.62;
      }
    }
    if (!reducedMotion) {
      const e = THREE.MathUtils.clamp((t - 0.25) / 2.4, 0, 1);
      const eased = 1 - Math.pow(1 - e, 3);
      geos.body.setDrawRange(0, Math.floor((lines.body.length / 6) * eased) * 2);
      geos.wheels.setDrawRange(0, Math.floor((lines.wheels.length / 6) * Math.max(0, (eased - 0.15) / 0.85)) * 2);
    }
  });

  return (
    <group ref={group} position={[0, -0.55, 0]}>
      <mesh geometry={shell.body} material={occluder} renderOrder={-1} />
      <mesh geometry={shell.cabin} material={occluder} renderOrder={-1} />
      <lineSegments geometry={geos.body}>
        <lineBasicMaterial color={ink} transparent opacity={0.85} />
      </lineSegments>
      <lineSegments geometry={geos.wheels}>
        <lineBasicMaterial color={accent} transparent opacity={0.95} />
      </lineSegments>
    </group>
  );
}

export default function Blueprint({
  ink,
  accent,
  active,
  reducedMotion,
}: {
  ink: string;
  accent: string;
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [0, 2, 10.5], fov: 13, near: 1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0.15, 0)}
    >
      <Drawing ink={ink} accent={accent} reducedMotion={reducedMotion} />
    </Canvas>
  );
}

