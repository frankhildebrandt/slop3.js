import { Nearest } from 'slop3.js/render/nearest'

export function beacons(eye: number, limit: number) {
  const points = Array.from({ length: 30 }, (_, i) => ({
    x: i * 71 % 441 - 220, z: i * 97 % 247 - 123,
  }))
  const subset = new Nearest<typeof points[number]>(limit)
  const active = subset.select(points, p => Math.hypot(p.x - eye, p.z))
  return { points, active }
}
