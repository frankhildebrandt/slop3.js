type Point = readonly [number, number, number]
type Position = [number, number, number]

export interface BoomOptions {
  distance: number
  step: number
  shoulder?: number
  lift?: number
  minimum?: number
  recovery?: number
}

/** Sweep along the camera arm. A caller-supplied clearance test handles the world's collision rules. */
export class CameraBoom {
  private extension = 1
  private readonly settings: Required<BoomOptions>

  constructor({ distance, step, shoulder = 0, lift = 0, minimum = 0, recovery = 3 }: BoomOptions) {
    if (![distance, step, shoulder, lift, minimum, recovery].every(Number.isFinite) ||
        distance <= 0 || step <= 0 || minimum < 0 || recovery <= 0) {
      throw new RangeError('Expected positive distance, step and recovery, and nonnegative minimum.')
    }
    this.settings = { distance, step, shoulder, lift, minimum, recovery }
  }

  reset() { this.extension = 1 }

  /** Return null when the boom must collapse into the first-person view. */
  position(eye: Point, direction: Point, yaw: number, seconds: number, clear: (p: Position) => boolean): Position | null {
    const { distance, step, shoulder, lift, minimum, recovery } = this.settings
    const x = -direction[0] * distance + Math.cos(yaw) * shoulder
    const y = -direction[1] * distance + lift
    const z = -direction[2] * distance - Math.sin(yaw) * shoulder
    const length = Math.hypot(x, y, z)
    const steps = Math.ceil(length / step)
    if (!eye.every(Number.isFinite) || !Number.isSafeInteger(steps) || !(seconds >= 0 && Number.isFinite(seconds))) {
      throw new RangeError('Expected a finite pivot and sweep and a nonnegative interval.')
    }
    const at = (t: number): Position => [eye[0] + x * t, eye[1] + y * t, eye[2] + z * t]
    let limit = 1
    for (let i = 1; i <= steps; i++) {
      if (clear(at(i / steps))) continue
      limit = (i - 1) / steps
      break
    }
    this.extension = Math.min(limit, this.extension + seconds * recovery)
    return length * this.extension >= minimum && this.extension > 0 && length > 0 ? at(this.extension) : null
  }
}
