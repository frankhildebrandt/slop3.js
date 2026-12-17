type Vec3 = [number, number, number]

/** Resolve one mutable body against a synchronous clearance predicate, including stair ascent and descent. */
export class AxisSweep {
  stairRise = 0

  constructor(private readonly clear: (point: Vec3) => boolean, private readonly stepHeight = 0,
    private readonly maxStep = .18) {
    if (!Number.isFinite(stepHeight) || stepHeight < 0 || !Number.isFinite(maxStep) || maxStep <= 0) {
      throw new RangeError('Invalid sweep distances.')
    }
  }

  /** Sweep one axis in substeps and settle against the first obstruction. */
  move(position: Vec3, axis: 0 | 1 | 2, amount: number, stepUp = false) {
    if (!Number.isFinite(amount)) throw new RangeError('Expected finite displacement.')
    const count = Math.ceil(Math.abs(amount) / this.maxStep)
    if (!Number.isSafeInteger(count)) throw new RangeError('Too many movement steps.')
    for (let step = 0; step < count; step++) {
      const start = position[axis]
      const increment = amount / count
      position[axis] += increment
      if (this.clear(position)) continue
      if (stepUp && axis !== 1 && this.stepOver(position, axis, start)) continue
      let clear = 0
      let blocked = 1
      for (let search = 0; search < 9; search++) {
        const middle = (clear + blocked) / 2
        position[axis] = start + increment * middle
        if (this.clear(position)) clear = middle
        else blocked = middle
      }
      position[axis] = start + increment * clear
      return true
    }
    return false
  }

  private stepOver(position: Vec3, axis: 0 | 2, start: number) {
    const end = position[axis]
    const height = position[1]
    position[axis] = start
    position[1] = height + this.stepHeight
    const clearance = this.clear(position)
    position[axis] = end
    if (clearance && this.clear(position)) {
      this.move(position, 1, -this.stepHeight)
      this.stairRise += position[1] - height
      return true
    }
    position[1] = height
    return false
  }

  /** Keep contact with the next tread while leaving deeper drops to gravity. */
  settleStep(position: Vec3, floor: number) {
    const falling = position[1]
    const tread = floor - this.stepHeight
    if (tread < falling && this.move(position, 1, tread - falling)) {
      this.stairRise += position[1] - floor
      return true
    }
    position[1] = falling
    return false
  }
}
