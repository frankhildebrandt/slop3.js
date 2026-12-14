import { swellSampler, type SwellState, type WaveSettings } from '../webgpu/swell.js'

type Point = readonly [number, number]
export interface BuoyancyState extends SwellState { windOffset: Point; offshoreWindOffset?: Point }
export interface MirroredFrame { offset: Point; blend: number }

/** Sample a floating body's height and slopes. Mirroring negates both partial derivatives. */
export function buoyancy(options: WaveSettings = {}) {
  const swellAt = swellSampler(options)
  return (x: number, z: number, sea: BuoyancyState, frame?: MirroredFrame) => {
    const near = swellAt(x, z, sea, sea.windOffset)
    if (!frame?.blend) return near
    const far = swellAt(frame.offset[0] - x, frame.offset[1] - z, sea, sea.offshoreWindOffset ?? sea.windOffset)
    const a = 1 - frame.blend, b = frame.blend
    return { height: near.height * a + far.height * b, x: near.x * a - far.x * b, z: near.z * a - far.z * b }
  }
}
