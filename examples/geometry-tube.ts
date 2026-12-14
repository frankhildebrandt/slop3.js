import { tube, type TubeRing } from 'slop3.js/geometry/tube'

export function bentTube(bend = .7, sides = 16) {
  const rings = Array.from({ length: 33 }, (_, i): TubeRing => {
    const t = i / 32, angle = t * Math.PI * 2
    return [bend * Math.sin(angle), 2 * t - 1, .25 * Math.cos(angle), .22, .18]
  })
  return tube(rings, sides)
}
