type Point = readonly [number, number]
const zero: Point = [0, 0]
const finite = ([x, z]: Point) => Number.isFinite(x) && Number.isFinite(z)

/** Keep wave phases continuous at one or two anchors as the wind turns. */
export class WindFrame {
  private previous?: { time: number; direction: Point }
  private offset = zero
  private offshoreOffset?: Point

  constructor(private readonly maxTurnRate: number) {
    if (!(maxTurnRate >= 0 && Number.isFinite(maxTurnRate))) throw new RangeError('Expected radians per second >= 0.')
  }

  reset() {
    this.previous = undefined
    this.offset = zero
    this.offshoreOffset = undefined
  }

  sample(direction: Point, time: number, eye: Point, offshore?: Point) {
    if (!(Math.abs(Math.hypot(...direction) - 1) < 1e-5) || !Number.isFinite(time) ||
        !finite(eye) || (offshore && !finite(offshore))) {
      throw new RangeError('Expected a unit heading, finite time and finite anchor coordinates.')
    }
    this.offshoreOffset = offshore ? this.offshoreOffset ?? this.offset : undefined
    const previous = this.previous
    if (previous) {
      const [east, south] = previous.direction
      const [targetEast, targetSouth] = direction
      const angle = Math.atan2(east * targetSouth - south * targetEast, east * targetEast + south * targetSouth)
      const limit = this.maxTurnRate * Math.max(0, time - previous.time)
      const heading = Math.atan2(south, east) + Math.max(-limit, Math.min(limit, angle))
      direction = [Math.cos(heading), Math.sin(heading)]
      const dx = east - direction[0], dz = south - direction[1]
      this.offset = shiftWindOffset(this.offset, dx, dz, eye[0], eye[1])
      if (offshore && this.offshoreOffset) {
        this.offshoreOffset = shiftWindOffset(this.offshoreOffset, dx, dz, offshore[0], offshore[1])
      }
    } else direction = [direction[0], direction[1]]
    this.previous = { time, direction }
    return { direction, windOffset: this.offset, offshoreWindOffset: this.offshoreOffset }
  }
}

function shiftWindOffset([along, across]: Point, dx: number, dz: number, x: number, z: number): Point {
  return [along + dx * x + dz * z, across - dz * x + dx * z]
}
