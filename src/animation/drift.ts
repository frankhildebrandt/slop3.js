/** Integrate a horizontal velocity. Large time jumps advance by at most one step. */
export class Drift {
  east = 0
  south = 0
  private last?: number

  constructor(private readonly maxStep = .1) {
    if (!Number.isFinite(maxStep) || maxStep <= 0) throw new RangeError('Expected a positive step in seconds.')
  }

  update(time: number, east: number, south: number) {
    const dt = Math.max(0, Math.min(this.maxStep, time - (this.last ?? time)))
    this.last = time
    this.east += east * dt
    this.south += south * dt
  }
}
