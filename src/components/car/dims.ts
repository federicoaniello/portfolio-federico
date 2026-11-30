/**
 * Shared dimensions of the FA-01 (metres).
 * Axes: +X = front of the car, +Y = up, Z = lateral (+Z is the right-hand side).
 */
export const CAR = {
  tailX: -2.29,
  noseX: 2.33,

  axleF: 1.32,
  axleR: -1.33,
  halfTrackF: 0.84,
  halfTrackR: 0.82,

  tireRadiusF: 0.34,
  tireRadiusR: 0.352,
  tireWidthF: 0.245,
  tireWidthR: 0.305,
  rimRadiusF: 0.254, // 20"
  rimRadiusR: 0.267, // 21"
} as const;

export type Axle = 'front' | 'rear';

export function wheelSpec(axle: Axle) {
  return axle === 'front'
    ? {
        x: CAR.axleF,
        halfTrack: CAR.halfTrackF,
        radius: CAR.tireRadiusF,
        width: CAR.tireWidthF,
        rimRadius: CAR.rimRadiusF,
      }
    : {
        x: CAR.axleR,
        halfTrack: CAR.halfTrackR,
        radius: CAR.tireRadiusR,
        width: CAR.tireWidthR,
        rimRadius: CAR.rimRadiusR,
      };
}
