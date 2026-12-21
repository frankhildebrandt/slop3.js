import { angleDifference, mix, smoothstep } from './interpolation.js'
import { trackIndex } from './track-index.js'

export type Footprint = readonly [x: number, z: number, yaw: number]

export interface Footstep {
  start: number
  end: number
  to: Footprint
  lift: number
}

/** One foot on a level floor. Steps use absolute time so a seek needs no warm-up. */
export class StepTrack {
  private readonly origin: Footprint
  private readonly steps: Footstep[]

  constructor(origin: Footprint, steps: readonly Footstep[]) {
    if (!origin.every(Number.isFinite)) throw new RangeError('Expected a finite footprint.')
    this.origin = [...origin]
    let yaw = origin[2]
    let planted = -Infinity
    this.steps = steps.map(({ start, end, to: [x, z, heading], lift }) => {
      if (![start, end, x, z, heading, lift].every(Number.isFinite) || start < planted || start >= end || lift < 0) {
        throw new RangeError('Expected finite, ordered, non-overlapping steps with non-negative lift.')
      }
      yaw += angleDifference(yaw, heading)
      planted = end
      return { start, end, to: [x, z, yaw], lift }
    })
  }

  /** Hold each landing exactly. Ease position and unwrapped yaw along the shortest turn. */
  poseAt(time: number) {
    const index = trackIndex(this.steps, time)
    const next = this.steps[index]
    const [x, z, yaw] = index > 0 ? this.steps[index - 1].to : this.origin
    if (!next || time === next.start) return { x, z, yaw, rise: 0 }
    const [tx, tz, heading] = next.to
    if (time >= next.end) return { x: tx, z: tz, yaw: heading, rise: 0 }

    const u = smoothstep(next.start, next.end, time)
    return {
      x: mix(x, tx, u), z: mix(z, tz, u), yaw: mix(yaw, heading, u),
      rise: next.lift * Math.sin(Math.PI * u),
    }
  }
}
