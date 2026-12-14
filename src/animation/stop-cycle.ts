import { roundoff, wrap } from '../period.js'

interface Stop<Id> {
  id: Id
  dwell: number
  travel: number
}

/** Repeating arrivals with individual dwell and travel times in seconds. The first stop starts at zero. */
export class StopCycle<Id extends number | string> {
  readonly period: number
  private readonly visits

  constructor(stops: readonly Stop<Id>[]) {
    let phase = 0
    this.visits = stops.map(({ id, dwell, travel }) => {
      if (!(dwell >= 0 && travel >= 0 && dwell + travel > 0)) throw new RangeError('Expected nonnegative stop times with a positive sum.')
      const visit = { id, dwell, phase }
      phase += dwell + travel
      return visit
    })
    if (!phase || !Number.isFinite(phase)) throw new RangeError('Expected a finite, nonempty cycle.')
    this.period = phase
  }

  /** Signed seconds since departure. Negative values mean the doors are still open. */
  at(seconds: number) {
    const tolerance = roundoff(seconds, this.period)
    const phase = wrap(seconds, this.period, tolerance)
    const next = this.visits.findIndex(visit => visit.phase > phase + tolerance)
    const index = (next < 0 ? this.visits.length : next) - 1
    const visit = this.visits[index]
    const sinceArrival = phase - visit.phase
    const travel = (sinceArrival <= tolerance ? 0 : sinceArrival) - visit.dwell
    const elapsed = Math.abs(travel) <= tolerance ? 0 : travel
    return { index, id: visit.id, elapsed, atStation: elapsed < 0 }
  }

  /** List at most one lap of upcoming stops, collapsing consecutive visits to the same place. */
  journey(seconds: number, limit = 3) {
    const { index, atStation, id: previous } = this.at(seconds)
    const upcoming: Id[] = []
    let last = previous
    for (let i = 1; i < this.visits.length && upcoming.length < limit; i++) {
      const { id } = this.visits[(index + i) % this.visits.length]
      if (id !== last) upcoming.push(id)
      last = id
    }
    return { previous, atStation, upcoming }
  }

  /** First arrival at or after the given time. A positive offset advances this vehicle's clock. */
  arrival(id: Id, seconds: number, offset = 0) {
    const tolerance = roundoff(seconds, this.period, offset)
    let wait = Infinity
    for (const visit of this.visits) {
      if (visit.id === id) wait = Math.min(wait, wrap(visit.phase - seconds - offset, this.period, tolerance))
    }
    return seconds + wait
  }
}
