export interface SampleArea { x: number, z: number, dx?: number, dz?: number }

/** Schedule a moving grid. A known revision permits reusing the overlapping rectangle. */
export class SampleWindow {
  private source?: object
  private mode = 0
  private revision?: number
  private band = 0
  private time = -Infinity
  private x = 0
  private z = 0

  constructor(private readonly margin: number, private readonly interval: number) {
    if (!Number.isSafeInteger(margin) || margin < 0 || !Number.isFinite(interval) || interval < 0) {
      throw new RangeError('Expected a nonnegative cell margin and interval in seconds.')
    }
  }

  /** Apply the returned plan before advancing again. Missing deltas require a full scan. */
  advance(source: object, x: number, z: number, time: number, mode = 0, revision?: number, band = 0): SampleArea | undefined {
    const dx = x - this.x, dz = z - this.z
    const same = source === this.source && mode === this.mode && time >= this.time
    if (same && time - this.time <= this.interval && Math.abs(dx) <= this.margin && Math.abs(dz) <= this.margin) return
    const reuse = same && revision !== undefined && revision === this.revision && band === this.band
    this.time = time
    if (reuse && !dx && !dz) return
    this.source = source
    this.mode = mode
    this.revision = revision
    this.band = band
    this.x = x
    this.z = z
    return reuse ? { x, z, dx, dz } : { x, z }
  }
}
