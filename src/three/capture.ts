import type { Camera } from 'three'

interface Bounds { width: number, height: number, scale: number }

/** Bound a pixel ratio by the available scale and both dimensions. */
export function captureRatio(width: number, height: number, limits: Bounds) {
  if (![width, height, limits.width, limits.height, limits.scale].every(v => v > 0 && Number.isFinite(v))) {
    throw new RangeError('Expected positive viewport and capture limits.')
  }
  return Math.min(limits.scale, limits.width / width, limits.height / height)
}

/** Fit an offscreen target inside a two-axis pixel budget while preserving the viewport aspect ratio. */
export function captureSize(width: number, height: number, limits: Bounds): [number, number] {
  const scale = captureRatio(width, height, limits)
  return [Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale))]
}

export interface CaptureTiming { moving: number, still: number, maxWait: number }

/** Track one camera pose per successful capture. Timestamps and intervals use seconds. */
export class CaptureSchedule {
  private pose?: Pick<Camera, 'position' | 'quaternion'>
  private updated = -Infinity
  private cost = 0

  constructor(private readonly timing: CaptureTiming) {
    const { moving, still, maxWait } = timing
    if (!(0 <= moving && moving <= still && still <= maxWait && Number.isFinite(maxWait))) {
      throw new RangeError('Expected 0 ≤ moving ≤ still ≤ maxWait in seconds.')
    }
    this.timing = { ...timing }
  }

  /** Force the next capture, even on a busy frame. */
  reset() { this.updated = -Infinity }

  /** Allow seven times the previous render cost, capped by maxWait. Checking leaves the clock unchanged. */
  due(camera: Camera, now: number, available = true) {
    if (!this.pose) return true
    const moved = this.pose.position.distanceToSquared(camera.position) > .15 ** 2 ||
      Math.abs(this.pose.quaternion.dot(camera.quaternion)) < .99999
    const { moving, still, maxWait } = this.timing
    const interval = Math.max(moved ? moving : still, Math.min(maxWait, this.cost * .007))
    const age = now - this.updated
    return (available || age >= maxWait) && age >= interval
  }

  /** Save the source camera after a successful draw. Measured cost is in milliseconds. */
  record(camera: Camera, now: number, costMs: number) {
    if (!Number.isFinite(now) || !Number.isFinite(costMs) || costMs < 0) throw new RangeError('Invalid capture timing.')
    if (this.pose) {
      this.pose.position.copy(camera.position)
      this.pose.quaternion.copy(camera.quaternion)
    } else {
      this.pose = { position: camera.position.clone(), quaternion: camera.quaternion.clone() }
    }
    this.updated = now
    this.cost = costMs
  }
}
