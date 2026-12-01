'use client';

import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type ComponentRef, type Ref } from 'react';
import * as THREE from 'three';
import { NATURAL_DYE, type Equipment, type MaterialId, type Pose, type Slot } from './data';
import { PART, partGeometry, type PartId } from './parts';
import { armorCanvas, blobShadowCanvas, dirtCanvas, grassTopCanvas, pixelTexture, skinCanvas } from './textures';

export type StageProps = {
  equipment: Equipment;
  dye: string;
  pose: Pose;
  dark: boolean;
  /** Pause rendering entirely (off-screen). */
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
};

/* --------------------------------- textures --------------------------------- */

function useSkinTexture() {
  const tex = useMemo(() => pixelTexture(skinCanvas()), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function useArmorTexture(slot: Slot, material: MaterialId | null, dye: string) {
  const dyeKey = material === 'leather' ? dye : NATURAL_DYE;
  const tex = useMemo(() => (material ? pixelTexture(armorCanvas(slot, material, dyeKey)) : null), [slot, material, dyeKey]);
  useEffect(() => () => tex?.dispose(), [tex]);
  return tex;
}

/* ---------------------------------- player ---------------------------------- */

/** Which armour slots wrap each body part, and how far they stand off the skin (in skin pixels). */
const LAYERS: Record<PartId, Array<{ slot: Slot; inflate: number }>> = {
  head: [{ slot: 'head', inflate: 1 }],
  body: [
    { slot: 'legs', inflate: 0.5 },
    { slot: 'chest', inflate: 1 },
  ],
  rArm: [{ slot: 'chest', inflate: 1 }],
  lArm: [{ slot: 'chest', inflate: 1 }],
  rLeg: [
    { slot: 'legs', inflate: 0.5 },
    { slot: 'feet', inflate: 1 },
  ],
  lLeg: [
    { slot: 'legs', inflate: 0.5 },
    { slot: 'feet', inflate: 1 },
  ],
};

type MeshProps = {
  part: PartId;
  inflate: number;
  map: THREE.Texture;
  cutout?: boolean;
  /** Little "snap on" scale pulse whenever the texture changes. */
  pop?: boolean;
};

function PartMesh({ part, inflate, map, cutout = false, pop = false }: MeshProps) {
  const ref = useRef<THREE.Mesh>(null);
  const amp = useRef(0);
  const geometry = partGeometry(part, inflate);
  const { center, pivot } = PART[part];

  useEffect(() => {
    if (pop) amp.current = 1;
  }, [map, pop]);

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m || amp.current <= 0) return;
    amp.current = Math.max(0, amp.current - dt * 4.5);
    m.scale.setScalar(1 + 0.14 * amp.current * amp.current);
  });

  return (
    <mesh ref={ref} geometry={geometry} position={[center[0] - pivot[0], center[1] - pivot[1], center[2] - pivot[2]]}>
      <meshLambertMaterial map={map} alphaTest={cutout ? 0.5 : 0} />
    </mesh>
  );
}

type GroupProps = {
  part: PartId;
  skin: THREE.Texture;
  armor: Record<Slot, THREE.Texture | null>;
  pop: boolean;
  ref?: Ref<THREE.Group>;
};

function PartGroup({ part, skin, armor, pop, ref }: GroupProps) {
  return (
    <group ref={ref} position={[...PART[part].pivot]}>
      <PartMesh part={part} inflate={0} map={skin} />
      {LAYERS[part].map(({ slot, inflate }) => {
        const map = armor[slot];
        return map ? <PartMesh key={slot} part={part} inflate={inflate} map={map} cutout pop={pop} /> : null;
      })}
    </group>
  );
}

function Player({ equipment, dye, pose, reducedMotion }: Pick<StageProps, 'equipment' | 'dye' | 'pose' | 'reducedMotion'>) {
  const skin = useSkinTexture();
  const head = useArmorTexture('head', equipment.head, dye);
  const chest = useArmorTexture('chest', equipment.chest, dye);
  const legs = useArmorTexture('legs', equipment.legs, dye);
  const feet = useArmorTexture('feet', equipment.feet, dye);
  const armor = useMemo(() => ({ head, chest, legs, feet }), [head, chest, legs, feet]);

  const root = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rArm = useRef<THREE.Group>(null);
  const lArm = useRef<THREE.Group>(null);
  const rLeg = useRef<THREE.Group>(null);
  const lLeg = useRef<THREE.Group>(null);
  const walk = useRef(0);

  useFrame((state, dt) => {
    walk.current += ((pose === 'walk' ? 1 : 0) - walk.current) * Math.min(1, dt * 6);
    const w = walk.current;
    const t = state.clock.elapsedTime;
    // Reduced motion: no loops, only a held stride when "walk" is chosen.
    const swing = reducedMotion ? 0.55 * w : Math.sin(t * 5.4) * 0.8 * w;
    const sway = reducedMotion ? 0 : Math.sin(t * 1.7);

    if (rLeg.current && lLeg.current && rArm.current && lArm.current) {
      rLeg.current.rotation.x = swing;
      lLeg.current.rotation.x = -swing;
      rArm.current.rotation.x = -swing * 0.9 + sway * 0.03 * (1 - w);
      lArm.current.rotation.x = swing * 0.9 - sway * 0.03 * (1 - w);
      rArm.current.rotation.z = -(0.04 + sway * 0.03 * (1 - w));
      lArm.current.rotation.z = 0.04 + sway * 0.03 * (1 - w);
    }
    if (headRef.current) headRef.current.rotation.y = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.14 * (1 - w * 0.6);
    if (root.current) root.current.position.y = 0.5 + (reducedMotion ? 0 : Math.abs(Math.sin(t * 5.4)) * 0.5 * w);
  });

  const pop = !reducedMotion;
  return (
    <group ref={root} position={[0, 0.5, 0]}>
      <PartGroup part="head" ref={headRef} skin={skin} armor={armor} pop={pop} />
      <PartGroup part="body" skin={skin} armor={armor} pop={pop} />
      <PartGroup part="rArm" ref={rArm} skin={skin} armor={armor} pop={pop} />
      <PartGroup part="lArm" ref={lArm} skin={skin} armor={armor} pop={pop} />
      <PartGroup part="rLeg" ref={rLeg} skin={skin} armor={armor} pop={pop} />
      <PartGroup part="lLeg" ref={lLeg} skin={skin} armor={armor} pop={pop} />
    </group>
  );
}

/* --------------------------------- environment --------------------------------- */

const PLATFORM = 26; // px

function Platform() {
  const { top, side, bottom } = useMemo(() => {
    const make = (canvas: HTMLCanvasElement, rx: number, ry: number) => {
      const tex = pixelTexture(canvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(rx, ry);
      return tex;
    };
    const n = PLATFORM / 16;
    return {
      top: make(grassTopCanvas(), n, n),
      side: make(dirtCanvas(true), n, 4 / 16),
      bottom: make(dirtCanvas(false), n, n),
    };
  }, []);
  useEffect(
    () => () => {
      top.dispose();
      side.dispose();
      bottom.dispose();
    },
    [top, side, bottom],
  );

  return (
    <mesh position={[0, -2, 0]}>
      <boxGeometry args={[PLATFORM, 4, PLATFORM]} />
      <meshLambertMaterial attach="material-0" map={side} />
      <meshLambertMaterial attach="material-1" map={side} />
      <meshLambertMaterial attach="material-2" map={top} />
      <meshLambertMaterial attach="material-3" map={bottom} />
      <meshLambertMaterial attach="material-4" map={side} />
      <meshLambertMaterial attach="material-5" map={side} />
    </mesh>
  );
}

function BlobShadow() {
  const tex = useMemo(() => pixelTexture(blobShadowCanvas()), []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}>
      <planeGeometry args={[15, 15]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

/* ------------------------------------ rig ------------------------------------ */

/** On touch, vertical swipes scroll the page; horizontal drags rotate the player. */
function allowVerticalSwipe(el: HTMLElement) {
  el.style.touchAction = 'pan-y';
}

/** Narrow / square viewports zoom out so the whole platform still fits. */
function fitCamera(camera: THREE.Camera, aspect: number) {
  if (!(camera instanceof THREE.PerspectiveCamera)) return;
  camera.zoom = THREE.MathUtils.clamp(aspect / 1.3, 0.7, 1);
  camera.updateProjectionMatrix();
}

function Rig({ reducedMotion, onReady }: Pick<StageProps, 'reducedMotion' | 'onReady'>) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const resume = useRef(0);
  const ready = useRef(false);
  const auto = useRef(true);

  // The page must keep scrolling over the canvas: no wheel zoom, vertical swipes pass through on touch.
  useEffect(() => {
    allowVerticalSwipe(gl.domElement);
    // OrbitControls sets touch-action: none when it connects, so apply it again right after.
    const id = window.setTimeout(() => allowVerticalSwipe(gl.domElement), 50);
    return () => window.clearTimeout(id);
  }, [gl]);

  useEffect(() => {
    fitCamera(camera, size.width / Math.max(1, size.height));
  }, [camera, size.width, size.height]);

  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);

  useFrame(() => {
    if (!ready.current) {
      ready.current = true;
      onReady?.();
    }
    if (controls.current) controls.current.autoRotate = auto.current && !reducedMotion;
  });

  useEffect(() => {
    const timer = resume;
    return () => window.clearTimeout(timer.current);
  }, []);

  return (
    <OrbitControls
      ref={controls}
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.12}
      rotateSpeed={0.8}
      minPolarAngle={0.9}
      maxPolarAngle={1.8}
      target={[0, 0.82, 0]}
      autoRotateSpeed={1.6}
      onStart={() => {
        window.clearTimeout(resume.current);
        auto.current = false;
      }}
      onEnd={() => {
        resume.current = window.setTimeout(() => (auto.current = true), 2600);
      }}
    />
  );
}

export default function ArmorStage({ equipment, dye, pose, dark, active, reducedMotion, onReady }: StageProps) {
  return (
    <Canvas
      flat
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ position: [3, 1.5, 5.5], fov: 28, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{ touchAction: 'pan-y' }}
    >
      <ambientLight intensity={dark ? 1.2 : 1.55} />
      <directionalLight position={[3, 6, 5]} intensity={dark ? 2.1 : 2.4} />
      <directionalLight position={[-4, 2, -3]} intensity={0.7} />
      <group scale={1 / 16}>
        <Platform />
        <BlobShadow />
        <Player equipment={equipment} dye={dye} pose={pose} reducedMotion={reducedMotion} />
      </group>
      <Rig reducedMotion={reducedMotion} onReady={onReady} />
    </Canvas>
  );
}
