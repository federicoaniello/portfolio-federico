export type ViewId = 'hero' | 'front' | 'side' | 'rear' | 'wheel' | 'wing';

type Vec3 = readonly [number, number, number];

export const VIEWS: Record<ViewId, { position: Vec3; target: Vec3 }> = {
  hero: { position: [5.4, 1.55, 5.2], target: [0, 0.5, 0] },
  front: { position: [5.8, 1.05, 2.4], target: [0.6, 0.45, 0] },
  side: { position: [0.3, 0.85, 7.6], target: [0, 0.5, 0] },
  rear: { position: [-5.6, 1.5, 3.4], target: [-0.4, 0.55, 0] },
  wheel: { position: [3.1, 0.5, 2.6], target: [1.32, 0.34, 0.8] },
  wing: { position: [-4.3, 1.75, 3.0], target: [-1.9, 0.9, 0] },
};
