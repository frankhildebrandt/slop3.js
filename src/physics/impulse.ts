export interface ImpulseDecay {
  /** Time constants in seconds. */
  ground: number
  air: number
  /** Stop when the horizontal speed falls below this threshold. */
  rest: number
}

/** Accumulate horizontal impulses and return the damped displacement for each simulation step. */
export class HorizontalImpulse {
  constructor(private readonly decay: ImpulseDecay) {
    if (![decay.ground, decay.air].every(v => v > 0 && Number.isFinite(v))
      || !Number.isFinite(decay.rest) || decay.rest < 0) throw new RangeError('Invalid impulse decay.')
  }

  private east = 0
  private south = 0

  push(east: number, south: number) {
    this.east += east
    this.south += south
  }

  reset() { this.east = this.south = 0 }

  /** Return displacement in world units after damping for dt seconds. */
  step(dt: number, grounded: boolean): [east: number, south: number] {
    if (!this.east && !this.south) return [0, 0]
    const fade = Math.exp(-dt / (grounded ? this.decay.ground : this.decay.air))
    this.east *= fade
    this.south *= fade
    if (Math.hypot(this.east, this.south) < this.decay.rest) this.reset()
    return [this.east * dt, this.south * dt]
  }
}
