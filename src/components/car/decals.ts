import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import {
  doorLineTexture,
  headlightTexture,
  intakeTexture,
  louvreTexture,
  rearGrilleTexture,
  sideIntakeTexture,
  tailLightTexture,
} from './textures';

/**
 * Surface details (intakes, lamps, vents, shut lines) are projected onto the finished body mesh
 * as decals, so they hug the curvature instead of floating above it.
 */

type TextureName = 'intake' | 'sideIntake' | 'headlight' | 'louvre' | 'tail' | 'rearGrille' | 'door';

type Spec = {
  texture: TextureName;
  /** Ray used to find the point on the body: origin + direction */
  origin: [number, number, number];
  dir: [number, number, number];
  size: [number, number];
  depth?: number;
  roll?: number;
  /** Also place a copy on the opposite (−Z) side */
  mirror?: boolean;
  emissive?: number;
};

const SPECS: Spec[] = [
  // front fascia
  { texture: 'intake', origin: [3.4, 0.19, 0], dir: [-1, 0, 0], size: [0.95, 0.17], depth: 0.16 },
  { texture: 'sideIntake', origin: [3.4, 0.2, 0.6], dir: [-1, 0, 0], size: [0.3, 0.11], depth: 0.14, mirror: true },
  // lamps
  { texture: 'headlight', origin: [1.98, 2, 0.6], dir: [0, -1, 0], size: [0.46, 0.17], depth: 0.16, roll: -0.95, mirror: true, emissive: 0.9 },
  // hood vents
  { texture: 'louvre', origin: [1.52, 2, 0], dir: [0, -1, 0], size: [0.46, 0.28], depth: 0.2 },
  // side intakes behind the doors
  { texture: 'sideIntake', origin: [-0.98, 0.56, 3], dir: [0, 0, -1], size: [0.58, 0.28], depth: 0.2, mirror: true },
  // engine cover louvres
  { texture: 'louvre', origin: [-1.55, 2, 0], dir: [0, -1, 0], size: [0.8, 0.46], depth: 0.2 },
  // tail
  { texture: 'tail', origin: [-3.4, 0.66, 0.5], dir: [1, 0, 0], size: [0.34, 0.13], depth: 0.1, mirror: true, emissive: 1.15 },
  { texture: 'rearGrille', origin: [-3.4, 0.42, 0], dir: [1, 0, 0], size: [1.1, 0.26], depth: 0.1 },
  // door
  { texture: 'door', origin: [0.05, 0.52, 3], dir: [0, 0, -1], size: [1.28, 0.7], depth: 0.2, mirror: true },
];

export type DecalPiece = {
  geometry: THREE.BufferGeometry;
  texture: THREE.Texture;
  emissive: number;
};

function makeTextures(): Record<TextureName, THREE.CanvasTexture> {
  return {
    intake: intakeTexture(),
    sideIntake: sideIntakeTexture(),
    headlight: headlightTexture(),
    louvre: louvreTexture(),
    tail: tailLightTexture(),
    rearGrille: rearGrilleTexture(),
    door: doorLineTexture(),
  };
}

function mirroredTexture(tex: THREE.Texture): THREE.Texture {
  const t = tex.clone();
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.x = -1;
  t.offset.x = 1;
  t.needsUpdate = true;
  return t;
}

export function buildDecals(target: THREE.Mesh): DecalPiece[] {
  target.updateMatrixWorld(true);
  const textures = makeTextures();
  const flipped: Partial<Record<TextureName, THREE.Texture>> = {};
  const raycaster = new THREE.Raycaster();
  const out: DecalPiece[] = [];

  const place = (spec: Spec, sideSign: 1 | -1) => {
    const origin = new THREE.Vector3(...spec.origin);
    const dir = new THREE.Vector3(...spec.dir);
    if (sideSign === -1) {
      origin.z *= -1;
      dir.z *= -1;
    }
    raycaster.set(origin, dir.normalize());
    const hit = raycaster.intersectObject(target, false)[0];
    if (!hit || !hit.face) return;

    const n = hit.face.normal.clone().transformDirection(target.matrixWorld);
    const helper = new THREE.Object3D();
    helper.position.copy(hit.point);
    if (Math.abs(n.y) > 0.92) helper.up.set(1, 0, 0);
    helper.lookAt(hit.point.clone().add(n));
    // top-projected decals are not mirrored by the geometry, so mirror roll and texture by hand
    const sideProjected = spec.dir[2] !== 0;
    const flip = sideSign === -1 && !sideProjected;
    helper.rotateZ((spec.roll ?? 0) * (flip ? -1 : 1));

    const geometry = new DecalGeometry(
      target,
      hit.point,
      helper.rotation,
      new THREE.Vector3(spec.size[0], spec.size[1], spec.depth ?? 0.2),
    );
    let texture: THREE.Texture = textures[spec.texture];
    if (flip) texture = flipped[spec.texture] ??= mirroredTexture(textures[spec.texture]);
    out.push({ geometry, texture, emissive: spec.emissive ?? 0 });
  };

  for (const spec of SPECS) {
    place(spec, 1);
    if (spec.mirror) place(spec, -1);
  }
  return out;
}
