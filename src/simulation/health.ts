export interface HealthState { health: number, exposure: number }

export function validHealth(state: unknown, maximum: number, grace: number): state is HealthState {
  if (!state || typeof state !== 'object') return false
  const { health, exposure } = state as HealthState
  return Number.isFinite(health) && health >= 0 && health <= maximum &&
    Number.isFinite(exposure) && exposure >= 0 && exposure <= grace
}

/** Track a replenishable resource under immediate and delayed environmental damage. */
export class ExposureHealth {
  health: number
  exposure = 0

  constructor(readonly maximum: number, readonly grace: number, saved?: HealthState) {
    if (!(maximum > 0 && grace >= 0 && Number.isFinite(maximum + grace))) throw new RangeError('Invalid health limits.')
    this.health = maximum
    if (saved) this.restore(saved)
  }

  restore(state: HealthState) {
    if (!validHealth(state, this.maximum, this.grace)) throw new RangeError('Invalid health state.')
    this.health = state.health
    this.exposure = state.exposure
  }

  reset() {
    this.health = this.maximum
    this.exposure = 0
  }

  /** Positive rates heal and negative ones drain. Delayed exposure counts only time beyond the grace period. */
  tick(seconds: number, rate: number, delayed = false) {
    const { health, exposure } = this
    const elapsed = delayed ? Math.max(0, seconds - (this.grace - exposure)) : seconds
    this.exposure = delayed ? Math.min(this.grace, exposure + seconds) : 0
    this.health = Math.max(0, Math.min(this.maximum, health + rate * elapsed))
    return this.health !== health || this.exposure !== exposure
  }

  /** Apply a sudden loss and report whether health remains. */
  hurt(points: number) {
    this.drain(points)
    return this.health > 0
  }

  /** Report a change and preserve an optional nonlethal floor. */
  drain(points: number, floor = 0) {
    const { health } = this
    if (health > floor && points > 0) this.health = Math.max(0, floor, health - points)
    return this.health !== health
  }

  heal(points: number) {
    this.health = Math.min(this.maximum, this.health + Math.max(0, points))
  }

  snapshot(): HealthState { return { health: this.health, exposure: this.exposure } }
}
