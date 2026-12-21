import { Spring } from './spring.js'

const turn = 2 * Math.PI

export interface SpinStop {
  /** Begin speeding up, then engage the selected slot at this time in seconds. */
  start: number
  stop: number
  /** Zero-based index in the direction of rotation. */
  slot: number
  /** Leave the slot and regain cruising speed. Omit for a permanent final hold. */
  resume?: readonly [release: number, end: number]
}

export interface SpinOptions {
  /** Angle at time zero before any stops, in radians. */
  phase?: number
  /** Spring travel at engagement in radians. Use zero for a rigid stop. */
  recoil?: number
}

/** Seek a wheel with equally spaced slots. Angles include complete turns across stops and restarts. */
export class IndexedSpin {
  private readonly stops
  private readonly phase: number
  private readonly recoil: number

  constructor(slots: number, private readonly speed: number, stops: readonly SpinStop[], {
    phase = 0, recoil = .15 * turn / slots,
  }: SpinOptions = {}) {
    const pitch = turn / slots
    if (!Number.isSafeInteger(slots) || slots < 1 || !(speed > 0 && speed < Infinity) ||
      !Number.isFinite(phase) || !(recoil >= 0 && recoil < pitch)) {
      throw new RangeError('Expected positive slots and radians per second, a finite phase and recoil below one slot.')
    }
    this.phase = phase
    this.recoil = recoil
    let offset = phase, previous = -Infinity
    this.stops = stops.map(({ start, stop, slot, resume }) => {
      if (!(Number.isInteger(slot) && slot >= 0 && slot < slots)) throw new RangeError('Unknown slot.')
      if (!Number.isFinite(start) || !Number.isFinite(stop) || start < previous || start >= stop ||
        (resume && !(stop <= resume[0] && resume[0] < resume[1] && resume[1] < Infinity))) {
        throw new RangeError('Expected ordered, finite, non-overlapping stop intervals.')
      }
      const [release, end] = resume ?? [Infinity, Infinity]
      if (stop === release && recoil > 0) throw new RangeError('Recoil needs a positive hold time.')
      previous = end
      const cruise = offset + speed * stop
      const rest = slot * pitch + turn * Math.ceil((cruise + turn - slot * pitch) / turn)
      const before = offset
      if (resume) {
        const minimum = rest + speed * (end - release) / 3
        offset += turn * Math.ceil((minimum - offset - speed * end) / turn)
      }
      return { start, stop, release, end, before, rest, after: offset }
    })
  }

  /** Sample any absolute time in seconds. A spring settles the last fraction of a slot. */
  angleAt(seconds: number) {
    if (!Number.isFinite(seconds)) throw new RangeError('Expected finite seconds.')
    let lo = 0, hi = this.stops.length
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (this.stops[mid].start <= seconds) lo = mid + 1
      else hi = mid
    }
    if (!lo) return this.phase + seconds * this.speed
    const { start, stop, release, end, before, rest, after } = this.stops[lo - 1]
    if (seconds >= end) return after + seconds * this.speed
    if (seconds < stop) {
      const u = (seconds - start) / (stop - start)
      const boost = rest - this.recoil - (before + this.speed * stop)
      return before + this.speed * seconds + boost * u * u
    }
    if (seconds < release) {
      if (!this.recoil) return rest
      const settle = new Spring(-this.recoil).step(0, seconds - stop, 4.8, .38)
      const fade = Math.min(1, (release - seconds) / Math.min(.1, release - stop))
      return rest + settle * fade * fade
    }
    const u = (seconds - release) / (end - release)
    const travel = after + this.speed * end - rest
    return rest + u * u * (travel * (3 - 2 * u) - this.speed * (end - seconds))
  }
}
