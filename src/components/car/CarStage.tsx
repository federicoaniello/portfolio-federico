'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';
import Car from './Car';
import type { CarConfig } from './config';
import { turntableTexture } from './textures';
import { VIEWS, type ViewId } from './views';

type Props = {
  config: CarConfig;
  view: ViewId;
  dark: boolean;
  /** Pause rendering entirely (off-screen). */
  active: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
};

type Controls = ComponentRef<typeof CameraControls>;

function Studio({ dark }: { dark: boolean }) {
  return (
    <Environment resolution={512} environmentIntensity={dark ? 0.6 : 1}>
      {/* large overhead softbox */}
      <Lightformer form="rect" intensity={1.5} position={[0, 6, 0]} scale={[10, 10, 1]} rotation-x={Math.PI / 2} />
      {/* long strip lights give the body its character lines */}
      <Lightformer form="rect" intensity={2.2} position={[-7, 2.2, 0]} scale={[10, 1.6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.2} position={[7, 2.2, 0]} scale={[10, 1.6, 1]} rotation-y={-Math.PI / 2} />
      <Lightformer form="rect" intensity={1.4} position={[0, 2.2, 7]} scale={[12, 1.6, 1]} rotation-y={Math.PI} />
      <Lightformer form="rect" intensity={1.0} position={[0, 2.2, -7]} scale={[12, 1.6, 1]} />
      {/* warm kicker so the paint doesn't go grey */}
      <Lightformer form="circle" intensity={1.1} color="#ffe2c4" position={[3, 3.5, -5]} scale={1.2} />
      {/* dark floor bounce */}
      <Lightformer form="rect" intensity={0.25} color="#8a8f99" position={[0, -1, 0]} scale={[14, 14, 1]} rotation-x={-Math.PI / 2} />
    </Environment>
  );
}

function Turntable({ dark }: { dark: boolean }) {
  const tex = useMemo(() => turntableTexture(dark ? '#ebe8df' : '#151513'), [dark]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]}>
      <circleGeometry args={[4.6, 96]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} opacity={dark ? 0.55 : 0.7} />
    </mesh>
  );
}

/** Wheel / right / middle buttons do nothing, so the page keeps scrolling over the canvas. */
function lockPageScroll(c: Controls) {
  c.mouseButtons.wheel = 0;
  c.mouseButtons.middle = 0;
  c.mouseButtons.right = 0;
}

/** On touch, vertical swipes scroll the page; horizontal drags rotate the car. */
function allowVerticalSwipe(el: HTMLElement) {
  el.style.touchAction = 'pan-y';
}

function Rig({ view, reducedMotion, onReady }: Pick<Props, 'view' | 'reducedMotion' | 'onReady'>) {
  const controls = useRef<Controls>(null);
  const gl = useThree((s) => s.gl);
  const lastInteraction = useRef(0);
  const ready = useRef(false);
  const firstView = useRef(true);

  // Camera presets (animated after the first one)
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const v = VIEWS[view];
    // Narrow / square viewports need the camera pulled back so the whole car still fits.
    const el = gl.domElement;
    const aspect = el.clientWidth / Math.max(1, el.clientHeight);
    const fit = view === 'wheel' ? 1 : THREE.MathUtils.clamp(1.28 / aspect, 1, 1.5);
    const [px, py, pz] = v.position;
    const [tx, ty, tz] = v.target;
    void c.setLookAt(tx + (px - tx) * fit, ty + (py - ty) * fit, tz + (pz - tz) * fit, tx, ty, tz, !firstView.current);
    firstView.current = false;
    lastInteraction.current = performance.now() + 2500;
  }, [view, gl]);

  // Don't hijack page scroll: wheel does nothing, vertical swipes still scroll the page on touch.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    lockPageScroll(c);
    const id = window.setTimeout(() => {
      lockPageScroll(c);
      allowVerticalSwipe(gl.domElement);
    }, 50);
    const onStart = () => {
      lastInteraction.current = performance.now();
    };
    const dom = gl.domElement;
    allowVerticalSwipe(dom);
    c.addEventListener('controlstart', onStart);
    c.addEventListener('control', onStart);
    return () => {
      window.clearTimeout(id);
      c.removeEventListener('controlstart', onStart);
      c.removeEventListener('control', onStart);
    };
  }, [gl]);

  useFrame((_, dt) => {
    if (!ready.current) {
      ready.current = true;
      onReady?.();
    }
    const c = controls.current;
    if (!c || reducedMotion) return;
    if (performance.now() - lastInteraction.current > 3200) c.rotate(dt * 0.16, 0, false);
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={2.4}
      maxDistance={11}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.05}
      smoothTime={0.45}
      draggingSmoothTime={0.14}
      azimuthRotateSpeed={0.7}
      polarRotateSpeed={0.6}
    />
  );
}

export default function CarStage({ config, view, dark, active, reducedMotion, onReady }: Props) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [...VIEWS.hero.position], fov: 30, near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: dark ? 1.05 : 1 }}
      style={{ touchAction: 'pan-y' }}
    >
      <Studio dark={dark} />
      <Turntable dark={dark} />
      <ContactShadows position={[0, 0.003, 0]} opacity={dark ? 0.85 : 0.5} scale={11} blur={2.6} far={2.4} resolution={768} color="#000000" />
      <Car config={config} />
      <Rig view={view} reducedMotion={reducedMotion} onReady={onReady} />
    </Canvas>
  );
}
