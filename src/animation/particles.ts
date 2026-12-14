export interface Particle {
  position: [number, number, number]
  velocity: [number, number, number]
  lifetime: number
  age: number
  gravity?: number
}

/** A bounded set of mutable Y-up particles with caller-defined payloads. Time is in seconds. */
export class ParticlePool<T extends Particle = Particle> {
  private readonly active: T[] = []

  constructor(readonly capacity: number, private readonly gravity = 9.81) {
    if (!Number.isSafeInteger(capacity) || capacity < 1 || !Number.isFinite(gravity)) {
      throw new RangeError('Expected positive integer capacity and finite gravity.')
    }
  }

  /** Live view in emission order. */
  get items(): readonly T[] { return this.active }

  clear() { this.active.length = 0 }

  /** Take ownership of one particle, retiring the oldest when full. */
  add(particle: T) {
    const { age, lifetime, gravity = this.gravity } = particle
    if (!(age >= 0 && age < lifetime) || !Number.isFinite(lifetime) || !Number.isFinite(gravity)) {
      throw new RangeError('Expected finite gravity and a particle age in [0, lifetime).')
    }
    if (this.active.length === this.capacity) this.active.shift()
    this.active.push(particle)
  }

  /** Apply gravity before translation, compacting survivors in place. */
  update(dt: number) {
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError('Expected a finite nonnegative time step.')
    let count = 0
    for (const item of this.active) {
      item.age += dt
      if (item.age >= item.lifetime) continue
      item.velocity[1] -= dt * (item.gravity ?? this.gravity)
      for (let i = 0; i < 3; i++) item.position[i] += item.velocity[i] * dt
      this.active[count++] = item
    }
    this.active.length = count
  }
}
