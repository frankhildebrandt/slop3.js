import { trackIndex } from './track-index.js'

/** One value per interval. Times are copied, payloads remain caller-owned. */
export class CueTrack<T> {
  private readonly cues

  constructor(entries: readonly (readonly [seconds: number, value: T])[], end: number) {
    if (!entries.length || !Number.isFinite(end)) throw new RangeError('Expected cues and a finite end.')
    this.cues = entries.map(([start, value], i) => {
      const stop = entries[i + 1]?.[0] ?? end
      if (!Number.isFinite(start) || !(start < stop)) throw new RangeError('Expected increasing cue times before the end.')
      return { start, end: stop, value }
    })
  }

  /** A boundary belongs to the new cue. Outside the track there is no active cue. */
  at(seconds: number) {
    const index = trackIndex(this.cues, seconds)
    const cue = this.cues[index]
    if (!cue || seconds >= cue.end) return
    const age = seconds - cue.start
    return { ...cue, index, age, remaining: cue.end - seconds, progress: age / (cue.end - cue.start) }
  }
}
