type Point = readonly [number, number, number]
export interface Aim { yaw: number; pitch: number }

/** A Y-up view points along -Z at zero yaw and pitch. */
export function gazeAt(eye: Point, target: Point): Aim {
  const x = target[0] - eye[0], y = target[1] - eye[1], z = target[2] - eye[2]
  return { yaw: Math.atan2(-x, -z), pitch: Math.atan2(y, Math.hypot(x, z)) }
}

/** Interpolate radians through the shorter arc, preserving unwrapped motion. */
export function mixAngle(from: number, to: number, share: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * share
}

/** Ease toward a moving subject. Releasing it lets the view keep the final pose. */
export class FocusTrack {
  private current = 1

  constructor(private readonly magnification: number, private readonly rate: number) {
    if (!(magnification > 0 && rate > 0 && Number.isFinite(magnification + rate))) {
      throw new RangeError('Expected a positive zoom factor and rate.')
    }
  }

  get zoom() { return this.current }

  step(seconds: number, aim: Aim, eye: Point, target?: Point) {
    if (!(seconds >= 0 && Number.isFinite(seconds))) throw new RangeError('Expected a nonnegative interval.')
    const share = 1 - Math.exp(-seconds * this.rate)
    this.current += ((target ? this.magnification : 1) - this.current) * share
    if (!target && Math.abs(this.current - 1) < .001) this.current = 1
    if (!target) return
    const { yaw, pitch } = gazeAt(eye, target)
    aim.yaw = mixAngle(aim.yaw, yaw, share)
    aim.pitch += (pitch - aim.pitch) * share
  }
}
