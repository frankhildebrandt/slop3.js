/** An exact damped spring for one scalar. Keep one instance per independently moving value. */
export class Spring {
  private speed = 0
  private position: number

  constructor(value = 0) {
    if (!Number.isFinite(value)) throw new RangeError('Expected a finite initial value.')
    this.position = value
  }

  get value() { return this.position }
  get velocity() { return this.speed }

  /** Move immediately and remove any momentum, for example when motion is disabled. */
  snap(value: number) {
    if (!Number.isFinite(value)) throw new RangeError('Expected a finite value.')
    this.speed = 0
    this.position = value
    return value
  }

  /** Hold the target constant for this interval. Frequency is in Hz, damping runs from free (0) to critical (1). */
  step(target: number, seconds: number, frequency = 2, damping = .8) {
    const omega = 2 * Math.PI * frequency
    if (!Number.isFinite(target) || !(seconds >= 0 && Number.isFinite(seconds)) ||
      !(omega > 0 && Number.isFinite(omega)) || !(damping >= 0 && damping <= 1)) {
      throw new RangeError('Expected a finite target, nonnegative seconds, positive frequency and damping in [0, 1].')
    }
    if (seconds === 0) return this.position
    const decay = damping * omega
    const rate = omega * Math.sqrt(1 - damping * damping)
    const scale = Math.exp(-decay * seconds)
    if (scale === 0) return this.snap(target)
    const c = scale * Math.cos(rate * seconds)
    const s = scale * (rate === 0 ? seconds : Math.sin(rate * seconds) / rate)
    const offset = this.position - target
    this.position = target + offset * c + (this.speed + decay * offset) * s
    this.speed = this.speed * c - (this.speed * decay + offset * omega * omega) * s
    return this.position
  }
}
