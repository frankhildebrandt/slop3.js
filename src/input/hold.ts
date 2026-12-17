/** Track a repeating action without tying its feedback cadence to its duration. All times use seconds. */
export class HoldCycle {
  active = false
  private elapsed = 0
  private pressed = false
  private next: number

  constructor(private readonly period: number, private readonly delay: number, private readonly repeat: number) {
    if (![period, repeat].every(v => v > 0 && Number.isFinite(v)) || !Number.isFinite(delay) || delay < 0) {
      throw new RangeError('Invalid hold timing.')
    }
    this.next = delay
  }

  get progress() { return this.active ? this.elapsed % this.period / this.period : 0 }

  /** Report at most one pulse per frame. A blocked press reports once until release. */
  step(dt: number, held: boolean, blocked = false): 'pulse' | 'blocked' | undefined {
    if (!held) return this.stop()
    const press = !this.pressed
    this.pressed = true
    if (blocked) {
      this.rewind()
      return press ? 'blocked' : undefined
    }
    this.active = true
    this.elapsed += dt
    if (this.elapsed < this.next) return
    this.next += this.repeat
    return 'pulse'
  }

  stop(): undefined {
    this.pressed = false
    this.rewind()
  }

  private rewind() {
    this.active = false
    this.elapsed = 0
    this.next = this.delay
  }
}
