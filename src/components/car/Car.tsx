'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import * as Aero from './aero';
import { buildCarShell, COCKPIT_FLOOR, type CarShell } from './body';
import { findOption, FINISHES, STRIPES, type CarConfig } from './config';
import { buildDecals, type DecalPiece } from './decals';
import { wheelSpec, type Axle } from './dims';
import { carbonTexture } from './textures';
import * as W from './wheels';

/* -------------------------------------------------------------------------- */
/*  Geometry (built once, shared by every <Car/>)                              */
/* -------------------------------------------------------------------------- */

const DESIGNS: W.WheelDesign[] = ['star', 'twin', 'mesh', 'aero'];
const CALIPER_ANGLE = 0.75;

type AxleAssets = {
  tire: THREE.BufferGeometry;
  barrel: THREE.BufferGeometry;
  disc: THREE.BufferGeometry;
  caliper: Record<1 | -1, THREE.BufferGeometry>;
  faces: Record<W.WheelDesign, { face: THREE.BufferGeometry; hub: THREE.BufferGeometry }>;
};

type Assets = {
  shell: CarShell;
  decals: DecalPiece[];
  axle: Record<Axle, AxleAssets>;
  kits: Record<'ducktail' | 'gt' | 'race' | 'sport' | 'track', Aero.AeroKit>;
};

let cachedAssets: Assets | null = null;

function buildAxle(axle: Axle): AxleAssets {
  const s = wheelSpec(axle);
  const faceZ = (s.width / 2) * 0.62;
  const faces = {} as AxleAssets['faces'];
  for (const d of DESIGNS) {
    faces[d] = { face: W.rimFaceGeometry(d, s.rimRadius, faceZ), hub: W.hubGeometry(d, faceZ) };
  }
  return {
    tire: W.tireGeometry(s.radius, s.width, s.rimRadius),
    barrel: W.rimBarrelGeometry(s.rimRadius, s.width * 0.9),
    disc: W.discGeometry(s.rimRadius),
    caliper: {
      1: W.caliperGeometry(s.rimRadius, CALIPER_ANGLE),
      [-1]: W.caliperGeometry(s.rimRadius, Math.PI - CALIPER_ANGLE),
    },
    faces,
  };
}

function getAssets(): Assets {
  if (cachedAssets) return cachedAssets;
  const shell = buildCarShell();
  const probe = new THREE.Mesh(shell.body, new THREE.MeshBasicMaterial());
  const decals = buildDecals(probe);
  cachedAssets = {
    shell,
    decals,
    axle: { front: buildAxle('front'), rear: buildAxle('rear') },
    kits: {
      ducktail: Aero.ducktail(),
      gt: Aero.gtWing(),
      race: Aero.raceWing(),
      sport: Aero.sportFront(),
      track: Aero.trackFront(),
    },
  };
  return cachedAssets;
}

/* -------------------------------------------------------------------------- */
/*  Materials                                                                  */
/* -------------------------------------------------------------------------- */

type Materials = ReturnType<typeof createMaterials>;

function createMaterials(assets: Assets, initial: CarConfig) {
  const fin = FINISHES.find((f) => f.id === initial.finish)!;
  const paintHex = findOption('paint', initial.paint) as { hex: string };
  const rimOpt = findOption('rim', initial.rim) as { hex: string; metalness: number; roughness: number };
  const calHex = findOption('caliper', initial.caliper) as { hex: string };
  const stripeHex = findOption('stripeColor', initial.stripeColor) as { hex: string };
  const stripeMode = STRIPES.find((s) => s.id === initial.stripe)!.mode;

  const stripe = {
    color: { value: new THREE.Color(stripeHex.hex) },
    mode: { value: stripeMode as number },
  };

  const paint = new THREE.MeshPhysicalMaterial({
    color: paintHex.hex,
    metalness: fin.metalness,
    roughness: fin.roughness,
    clearcoat: fin.clearcoat,
    clearcoatRoughness: fin.clearcoatRoughness,
  });
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.uStripeColor = stripe.color;
    shader.uniforms.uStripeMode = stripe.mode;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObjPos = position;\nvObjNormal = normal;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;\nuniform vec3 uStripeColor;\nuniform float uStripeMode;',
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          float az = abs(vObjPos.z);
          float aa = fwidth(az) * 1.2 + 1e-4;
          float single = 1.0 - smoothstep(0.09 - aa, 0.09 + aa, az);
          float dual = smoothstep(0.06 - aa, 0.06 + aa, az) * (1.0 - smoothstep(0.125 - aa, 0.125 + aa, az));
          float m = uStripeMode > 1.5 ? dual : (uStripeMode > 0.5 ? single : 0.0);
          m *= smoothstep(0.35, 0.75, vObjNormal.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, uStripeColor, m);
        }`,
      );
  };

  const rim = new THREE.MeshPhysicalMaterial({
    color: rimOpt.hex,
    metalness: rimOpt.metalness,
    roughness: rimOpt.roughness,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
  });
  const caliper = new THREE.MeshPhysicalMaterial({ color: calHex.hex, roughness: 0.36, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 });

  const decalMats = assets.decals.map(
    (d) =>
      new THREE.MeshStandardMaterial({
        map: d.texture,
        transparent: true,
        roughness: 0.32,
        metalness: 0.2,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        depthWrite: false,
        emissive: d.emissive ? new THREE.Color('#ffffff') : new THREE.Color('#000000'),
        emissiveMap: d.emissive ? d.texture : null,
        emissiveIntensity: d.emissive,
      }),
  );

  return {
    stripe,
    paint,
    rim,
    caliper,
    decalMats,
    trim: new THREE.MeshStandardMaterial({ color: '#0f0f11', roughness: 0.55, metalness: 0.1 }),
    well: new THREE.MeshStandardMaterial({ color: '#030303', roughness: 1, metalness: 0 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#0a0e13',
      roughness: 0.04,
      metalness: 0,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.5,
    }),
    carbon: new THREE.MeshPhysicalMaterial({
      map: carbonTexture(),
      color: '#8c8c8c',
      roughness: 0.58,
      metalness: 0.1,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      envMapIntensity: 0.4,
    }),
    tire: new THREE.MeshStandardMaterial({ color: '#0c0c0d', roughness: 0.88, metalness: 0 }),
    barrel: new THREE.MeshStandardMaterial({ color: '#1a1b1e', roughness: 0.5, metalness: 0.9, side: THREE.DoubleSide }),
    disc: new THREE.MeshStandardMaterial({ color: '#8b8e94', roughness: 0.42, metalness: 1 }),
    titanium: new THREE.MeshStandardMaterial({ color: '#9a8f7d', roughness: 0.3, metalness: 1, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.9 }),
    interior: new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.78, metalness: 0.05 }),
    accent: new THREE.MeshStandardMaterial({ color: '#c8c8cc', roughness: 0.35, metalness: 0.9 }),
  };
}

/* -------------------------------------------------------------------------- */
/*  Small animation helpers                                                    */
/* -------------------------------------------------------------------------- */

/** Part that "snaps in" when it mounts (scale about its own origin or drop from above). */
function PopIn({ mode, children }: { mode: 'scale' | 'drop'; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g || t.current >= 1) return;
    t.current = Math.min(1, t.current + dt / 0.42);
    const e = 1 - Math.pow(1 - t.current, 3);
    if (mode === 'scale') g.scale.setScalar(0.55 + 0.45 * e);
    else g.position.y = (1 - e) * 0.16;
  });
  return (
    <group ref={ref} scale={mode === 'scale' ? 0.55 : 1} position={[0, mode === 'drop' ? 0.16 : 0, 0]}>
      {children}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sub-assemblies                                                             */
/* -------------------------------------------------------------------------- */

function Wheel({
  axle,
  side,
  config,
  assets,
  m,
}: {
  axle: Axle;
  side: 1 | -1;
  config: CarConfig;
  assets: Assets;
  m: Materials;
}) {
  const spec = wheelSpec(axle);
  const a = assets.axle[axle];
  const faces = a.faces[config.wheel];
  return (
    <group position={[spec.x, spec.radius, side * spec.halfTrack]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
      <mesh geometry={a.tire} material={m.tire} />
      <mesh geometry={a.barrel} material={m.barrel} />
      <mesh geometry={a.disc} material={m.disc} />
      <mesh geometry={a.caliper[side]} material={m.caliper} />
      <PopIn key={config.wheel} mode="scale">
        <mesh geometry={faces.face} material={m.rim} />
        <mesh geometry={faces.hub} material={m.rim} />
      </PopIn>
    </group>
  );
}

function Interior({ m }: { m: Materials }) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, s * 0.33]}>
          <mesh position={[-0.22, COCKPIT_FLOOR + 0.1, 0]} material={m.interior}>
            <boxGeometry args={[0.52, 0.12, 0.42]} />
          </mesh>
          <mesh position={[-0.48, COCKPIT_FLOOR + 0.3, 0]} rotation={[0, 0, 0.2]} material={m.interior}>
            <boxGeometry args={[0.1, 0.46, 0.42]} />
          </mesh>
          <mesh position={[-0.55, COCKPIT_FLOOR + 0.55, 0]} material={m.interior}>
            <boxGeometry args={[0.09, 0.14, 0.22]} />
          </mesh>
        </group>
      ))}
      {/* centre tunnel */}
      <mesh position={[-0.1, COCKPIT_FLOOR + 0.16, 0]} material={m.interior}>
        <boxGeometry args={[1.0, 0.26, 0.2]} />
      </mesh>
      {/* dashboard */}
      <mesh position={[0.66, COCKPIT_FLOOR + 0.18, 0]} material={m.interior}>
        <boxGeometry args={[0.3, 0.38, 1.1]} />
      </mesh>
      {/* steering wheel */}
      <group position={[0.38, COCKPIT_FLOOR + 0.38, -0.33]} rotation={[0, 0, 0.5]}>
        <mesh rotation={[0, Math.PI / 2, 0]} material={m.interior}>
          <torusGeometry args={[0.15, 0.016, 12, 40]} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={m.accent}>
          <cylinderGeometry args={[0.03, 0.03, 0.03, 20]} />
        </mesh>
      </group>
    </group>
  );
}

function Mirrors({ m }: { m: Materials }) {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[0.58, 0.97, s * 0.88]}>
          <mesh scale={[1.15, 0.6, 0.8]} material={m.paint}>
            <sphereGeometry args={[0.085, 24, 16]} />
          </mesh>
          <mesh position={[0.02, -0.03, -s * 0.07]} material={m.trim}>
            <boxGeometry args={[0.05, 0.04, 0.1]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Exhaust({ m }: { m: Materials }) {
  const zs = [-0.42, -0.2, 0.2, 0.42];
  return (
    <group>
      {zs.map((z) => (
        <group key={z} position={[-2.3, 0.37, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={m.titanium}>
            <cylinderGeometry args={[0.042, 0.04, 0.13, 32, 1, true]} />
          </mesh>
          <mesh position={[0.04, 0, 0]} rotation={[0, -Math.PI / 2, 0]} material={m.dark}>
            <circleGeometry args={[0.038, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  The car                                                                    */
/* -------------------------------------------------------------------------- */

/** Eases the shared materials toward the selected options (called every frame). */
function easeMaterials(m: Materials, c: CarConfig, tmp: THREE.Color, dt: number) {
  const k = 1 - Math.exp(-dt * 9);

  const fin = FINISHES.find((f) => f.id === c.finish)!;
  m.paint.color.lerp(tmp.set((findOption('paint', c.paint) as { hex: string }).hex), k);
  m.paint.metalness += (fin.metalness - m.paint.metalness) * k;
  m.paint.roughness += (fin.roughness - m.paint.roughness) * k;
  m.paint.clearcoat += (fin.clearcoat - m.paint.clearcoat) * k;
  m.paint.clearcoatRoughness += (fin.clearcoatRoughness - m.paint.clearcoatRoughness) * k;

  const rim = findOption('rim', c.rim) as { hex: string; metalness: number; roughness: number };
  m.rim.color.lerp(tmp.set(rim.hex), k);
  m.rim.metalness += (rim.metalness - m.rim.metalness) * k;
  m.rim.roughness += (rim.roughness - m.rim.roughness) * k;

  m.caliper.color.lerp(tmp.set((findOption('caliper', c.caliper) as { hex: string }).hex), k);

  m.stripe.mode.value = STRIPES.find((s) => s.id === c.stripe)!.mode;
  m.stripe.color.value.lerp(tmp.set((findOption('stripeColor', c.stripeColor) as { hex: string }).hex), k);
}

export default function Car({ config }: { config: CarConfig }) {
  const assets = useMemo(() => getAssets(), []);
  const [m] = useState(() => createMaterials(assets, config));

  const target = useRef(config);
  useEffect(() => {
    target.current = config;
  }, [config]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((_, dt) => easeMaterials(m, target.current, tmp, dt));

  const wing = config.wing === 'none' ? null : assets.kits[config.wing];
  const front = config.front === 'standard' ? null : assets.kits[config.front];

  return (
    <group>
      <mesh geometry={assets.shell.body} material={[m.paint, m.trim, m.well]} />
      <mesh geometry={assets.shell.cabin} material={[m.glass, m.paint]} />
      {assets.decals.map((d, i) => (
        <mesh key={i} geometry={d.geometry} material={m.decalMats[i]} renderOrder={2} />
      ))}

      <Interior m={m} />
      <Mirrors m={m} />
      <Exhaust m={m} />

      {(['front', 'rear'] as const).flatMap((axle) =>
        ([1, -1] as const).map((side) => (
          <Wheel key={`${axle}${side}`} axle={axle} side={side} config={config} assets={assets} m={m} />
        )),
      )}

      {front && (
        <PopIn key={config.front} mode="drop">
          {front.carbon && <mesh geometry={front.carbon} material={m.carbon} />}
          {front.paint && <mesh geometry={front.paint} material={m.paint} />}
        </PopIn>
      )}
      {wing && (
        <PopIn key={config.wing} mode="drop">
          {wing.carbon && <mesh geometry={wing.carbon} material={m.carbon} />}
          {wing.paint && <mesh geometry={wing.paint} material={m.paint} />}
        </PopIn>
      )}
    </group>
  );
}
