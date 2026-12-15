import type { Point3 } from '../frustum.js'

interface Emitter { location: Point3, reach: number, particles: boolean }
interface Candidate<T> { source: T, distance: number, rank: number }

/** Rank lights and nearby particle sources independently in one distance pass. Both result arrays are reused. */
export class EmitterList<T extends Emitter> {
  readonly lights: T[] = []
  readonly particles: T[] = []
  private readonly ranked: Candidate<T>[] = []
  private readonly details: Candidate<T>[] = []

  constructor(private readonly radius: number, private readonly limit: number) {
    if (!(radius >= 0) || !Number.isSafeInteger(limit) || limit < 0) throw new RangeError('Invalid particle budget.')
  }

  /** Lower ranks win. Ties resolve by squared distance and then source order. */
  select(sources: readonly T[], [x, y, z]: Point3, horizon: number, rank?: (source: T, squared: number) => number) {
    const { ranked, details, lights, particles } = this
    let size = 0
    details.length = 0
    for (const source of sources) {
      const p = source.location
      const distance = (p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2
      const lit = distance < (horizon + source.reach) ** 2
      const near = source.particles && distance < this.radius ** 2
      if (!lit) {
        if (near) details.push({ source, distance, rank: 0 })
        continue
      }
      const entry = ranked[size] ?? { source, distance, rank: 0 }
      entry.source = source
      entry.distance = distance
      entry.rank = rank ? rank(source, distance) : distance
      ranked[size++] = entry
      if (near) details.push(entry)
    }
    ranked.length = lights.length = size
    ranked.sort((a, b) => a.rank - b.rank || a.distance - b.distance)
    for (let i = 0; i < size; i++) lights[i] = ranked[i].source
    details.sort((a, b) => a.distance - b.distance)
    particles.length = Math.min(this.limit, details.length)
    for (let i = 0; i < particles.length; i++) particles[i] = details[i].source
  }
}
