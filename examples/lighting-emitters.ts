import { EmitterList } from 'slop3.js/lighting/emitters'

export function lampPool(eye: number, radius: number) {
  const lamps = Array.from({ length: 15 }, (_, i) => ({
    location: [(i - 7) * 3, 0, 0] as const,
    reach: 2 + i % 3, particles: i % 4 !== 0,
  }))
  const pool = new EmitterList<typeof lamps[number]>(radius, 5)
  pool.select(lamps, [eye, 0, 0], 8)
  return { lamps, pool }
}
