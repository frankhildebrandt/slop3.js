import { trackIndex } from './track-index.js'

/** Integrate smooth changes of playback speed. Source time is zero at the first key. */
export class SpeedTrack {
  private readonly keys

  constructor(keys: readonly (readonly [seconds: number, speed: number])[]) {
    if (!keys.length) throw new RangeError('Expected at least one speed.')
    let time = 0
    this.keys = keys.map(([start, speed], i) => {
      if (!Number.isFinite(start) || !Number.isFinite(speed)) throw new RangeError('Expected a finite time and speed.')
      if (i) {
        const [before, previous] = keys[i - 1]
        if (start <= before) throw new RangeError('Expected increasing key times.')
        time += (start - before) * (.5 * previous + .5 * speed)
      }
      return { start, speed, time }
    })
  }

  /** Hold the nearest speed outside the keys. Equal zero-speed keys freeze the source clock. */
  at(seconds: number) {
    const index = trackIndex(this.keys, seconds)
    const { start, speed, time } = this.keys[Math.max(0, index)]
    const next = this.keys[index + 1]
    const dt = seconds - start
    if (index < 0 || !next) return { time: time + dt * speed, speed }
    const u = dt / (next.start - start)
    const difference = (next.speed - speed) * u * u
    return {
      time: time + dt * (speed + difference * (1 - .5 * u)),
      speed: speed + difference * (3 - 2 * u),
    }
  }
}
