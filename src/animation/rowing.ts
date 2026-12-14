/** Paired angles in radians, with a positive steepness for catch and release. */
export interface OarRig {
  sweep: readonly [catchAngle: number, releaseAngle: number]
  lift: readonly [raised: number, buried: number]
  rest: readonly [sweep: number, lift: number]
  feather: number
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Create a mirrored stroke. Pass side ±1, phase in turns and strength from rest (0) to full reach (1). */
export function rowingStroke({ sweep: [start, end], lift: [raised, buried], rest: [yaw, pitch], feather }: OarRig) {
  if (feather <= 0 || ![start, end, raised, buried, yaw, pitch, feather].every(Number.isFinite)) {
    throw new RangeError('Expected finite angles and a positive feather.')
  }
  const divisor = Math.tanh(feather)
  return (side: number, phase: number, strength = 1) => {
    const angle = phase * Math.PI * 2
    const travel = (1 - Math.cos(angle)) / 2
    const depth = (Math.tanh(feather * Math.sin(angle)) / divisor + 1) / 2
    return {
      sweep: side * mix(yaw, mix(start, end, travel), strength),
      lift: side * mix(pitch, mix(raised, buried, depth), strength),
    }
  }
}
