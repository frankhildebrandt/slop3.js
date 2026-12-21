import { smoothstep, smoothWindow } from './interpolation.js'

/** Pose one fluttering sheet during its flight. Sheet coordinates and travel are in units of sheet height, Y up. */
export function paperFlight(progress: number, phase: number, wind = 0) {
  if (!(progress >= 0 && progress <= 1) || !Number.isFinite(phase) || !Number.isFinite(wind)) {
    throw new RangeError('Expected progress in [0,1], a phase in radians and finite lateral travel.')
  }
  const spread = smoothstep(0, .71, progress)
  const angle = phase + 12 * progress
  const x = spread * (wind + 1.8 * Math.sin(.82 * angle))
  const y = 9 * progress + spread * .28 * Math.sin(angle)
  const z = spread * 2.4 * Math.cos(.62 * angle)
  const bend = .4 + .66 * Math.sin(angle * 1.63)
  const spin = phase + progress * 7
  const c = Math.cos(angle), s = Math.sin(angle)
  const cp = Math.cos(angle * .94), sp = Math.sin(angle * .94)
  const cr = Math.cos(spin), sr = Math.sin(spin)

  /** Bend about the centerline before applying the three rotations. */
  function point(u: number, v: number) {
    const bow = bend * v * v
    const a = u * c - bow * s, b = u * s + bow * c
    const h = v * cp - b * sp
    return [x + a * cr - h * sr, y + a * sr + h * cr, z + v * sp + b * cp] as const
  }
  return { x, y, z, point, opacity: smoothWindow(0, .12, .72, 1, progress) }
}
