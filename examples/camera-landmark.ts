import { pickLandmark } from 'slop3.js/camera/landmark'

export function summit(height: (x: number, z: number) => number, bias: number) {
  const bounds = { minX: -40, maxX: 40, minZ: -16, maxZ: 16, stepX: 5, stepZ: 4 }
  return pickLandmark(bounds, height, (x, y, z) =>
    y - .009 * ((x - bias) ** 2 + z ** 2))
}
