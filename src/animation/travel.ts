interface Limits {
  speed: number
  acceleration: number
  minimumDuration?: number
}

/** Symmetric acceleration and braking, with a constant-speed section on longer runs. */
export class Travel {
  readonly duration: number
  private readonly speed
  private readonly ramp
  private readonly acceleration

  constructor(private readonly length: number, { speed, acceleration, minimumDuration = 0 }: Limits) {
    if (![length, speed, acceleration, minimumDuration].every(Number.isFinite)
      || length <= 0 || speed <= 0 || acceleration <= 0 || minimumDuration < 0) {
      throw new RangeError('Expected positive length, speed and acceleration and a nonnegative minimum duration.')
    }
    if (minimumDuration) acceleration = Math.min(acceleration, 4 * length / minimumDuration ** 2)
    this.acceleration = acceleration
    this.speed = Math.min(speed, Math.sqrt(length * acceleration))
    this.ramp = this.speed / acceleration
    this.duration = length / this.speed + this.ramp
  }

  /** Distance along the run in world units. Hold either endpoint outside the time interval. */
  at(seconds: number) {
    if (seconds <= 0) return 0
    if (seconds >= this.duration) return this.length
    if (seconds < this.ramp) return this.acceleration * seconds ** 2 / 2
    if (seconds > this.duration - this.ramp) return this.length - this.acceleration * (this.duration - seconds) ** 2 / 2
    return this.speed * (seconds - this.ramp / 2)
  }
}

/** Integrate two equal speed ramps over a fixed duration. Multiply by cruise speed for distance. */
export function cruiseSeconds(elapsed: number, duration: number, ramp: number) {
  if (!Number.isFinite(duration) || !(ramp >= 0 && 2 * ramp <= duration)) {
    throw new RangeError('Both ramps must fit inside the duration.')
  }
  if (elapsed <= 0) return 0
  if (elapsed >= duration) return duration - ramp
  if (elapsed < ramp) return elapsed ** 2 / (2 * ramp)
  if (elapsed <= duration - ramp) return elapsed - ramp / 2
  return duration - ramp - (duration - elapsed) ** 2 / (2 * ramp)
}
