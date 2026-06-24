'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useTheme } from 'next-themes';

function Particles({ theme }: { theme: string | undefined }) {
    const ref = useRef<THREE.Points>(null);
    const count = 5000;

    const [positions, colors] = useMemo(() => {
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        // Choose colors based on theme
        const isDark = theme !== 'light';
        const color1 = new THREE.Color(isDark ? '#3b82f6' : '#2563eb'); // blue
        const color2 = new THREE.Color(isDark ? '#10b981' : '#059669'); // emerald
        const mixedColor = new THREE.Color();

        for (let i = 0; i < count; i++) {
            const theta = Math.random() * 2 * Math.PI;
            const phi = Math.acos((Math.random() * 2) - 1);
            const r = 2.5 + Math.random() * 1.5;

            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);

            positions.set([x, y, z], i * 3);

            mixedColor.lerpColors(color1, color2, Math.random());
            colors.set([mixedColor.r, mixedColor.g, mixedColor.b], i * 3);
        }
        return [positions, colors];
    }, [theme]);

    const time = useRef(0);

    useFrame((state, delta) => {
        time.current += delta;
        if (ref.current) {
            ref.current.rotation.y = time.current * 0.05;
            ref.current.rotation.z = time.current * 0.02;

            // Mouse interaction
            const targetX = state.pointer.x * 0.5;
            const targetY = state.pointer.y * 0.5;

            ref.current.rotation.y += 0.02 * (targetX - ref.current.rotation.y);
            ref.current.rotation.x += 0.02 * (targetY - ref.current.rotation.x);
        }
    });

    return (
        <points ref={ref} key={theme}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    count={positions.length / 3}
                    array={positions}
                    itemSize={3}
                    args={[positions, 3]}
                />
                <bufferAttribute
                    attach="attributes-color"
                    count={colors.length / 3}
                    array={colors}
                    itemSize={3}
                    args={[colors, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.04}
                vertexColors
                transparent
                opacity={0.8}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}

export default function Scene() {
    const { resolvedTheme } = useTheme();

    return (
        <div className="absolute inset-0 z-0 opacity-70 pointer-events-auto">
            <Canvas camera={{ position: [0, 0, 7], fov: 45 }}>
                <ambientLight intensity={0.5} />
                {resolvedTheme !== 'light' && (
                    <Stars radius={100} depth={50} count={2000} factor={4} saturation={0} fade speed={1} />
                )}
                <Particles theme={resolvedTheme} />
            </Canvas>
        </div>
    );
}
