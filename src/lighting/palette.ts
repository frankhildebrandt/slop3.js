import type { Point3 } from '../frustum.js'

interface Falloff { range?: number, power?: number, alpha?: number }

/** Encode linear RGB and a constant auxiliary channel as native RGBA8 words for VoxelLightField. */
export function lightPalette([r, g, b]: Point3, levels: number, { range = levels, power = 2, alpha = 1 }: Falloff = {}) {
  if (!Number.isInteger(levels) || levels < 1 || levels > 255 || !Number.isFinite(range) || range < levels
    || !Number.isFinite(power) || power <= 0 || ![r, g, b, alpha].every(c => c >= 0 && c <= 1)) {
    throw new RangeError('Expected 1–255 levels within range, positive power and channels in [0, 1].')
  }
  const rgba = new Uint8Array((levels + 1) * 4)
  for (let i = 1; i <= levels; i++) {
    const strength = (i / range) ** power * 255
    rgba[i * 4] = Math.round(r * strength)
    rgba[i * 4 + 1] = Math.round(g * strength)
    rgba[i * 4 + 2] = Math.round(b * strength)
    rgba[i * 4 + 3] = Math.round(alpha * 255)
  }
  return new Uint32Array(rgba.buffer)
}
