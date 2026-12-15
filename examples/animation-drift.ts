import { Drift } from 'slop3.js/animation/drift'

export function windTrail(speed: number, gust: number) {
  const drift = new Drift(.1)
  const trail = []
  for (let i = 0; i <= 80; i++) {
    const time = i / 20
    drift.update(time, speed, Math.cos(time * 2.4) * gust)
    trail.push([drift.east, drift.south] as const)
  }
  return trail
}
