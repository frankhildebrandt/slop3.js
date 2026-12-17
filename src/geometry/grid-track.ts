import { Path2 } from './path.js'

type RailPoint = [number, number]

export interface RailTurn { pivot: RailPoint; from: RailPoint; to: RailPoint; radius: number }

/** Use the same quadratic turn for vehicle positions and both rail heads. */
export function railTurn(track: readonly RailPoint[], index: number, radius: number): RailTurn | undefined {
  const pivot = track[index], from = track[index - 1], to = track[index + 1]
  if (!pivot || !from || !to || pivot[0] === from[0] && pivot[0] === to[0] || pivot[1] === from[1] && pivot[1] === to[1]) return
  return { pivot, from, to, radius: Math.min(radius, Math.hypot(pivot[0] - from[0], pivot[1] - from[1]) / 2,
    Math.hypot(pivot[0] - to[0], pivot[1] - to[1]) / 2) }
}

export function pointOnTurn({ from, pivot, to, radius }: RailTurn, t: number) {
  const a = radius * (1 - t) ** 2, b = radius * t ** 2
  return [
    pivot[0] + Math.sign(from[0] - pivot[0]) * a + Math.sign(to[0] - pivot[0]) * b + .5,
    pivot[1] + Math.sign(from[1] - pivot[1]) * a + Math.sign(to[1] - pivot[1]) * b + .5,
  ] as RailPoint
}

/** Measure a grid centerline once and round each corner without shifting the straight sections. */
export class GridTrack {
  private readonly path: Path2
  private readonly turns: (RailTurn | undefined)[]
  readonly offsets: readonly number[]
  readonly length: number

  constructor(points: readonly RailPoint[], radius: number) {
    if (!(radius >= 0) || !Number.isFinite(radius)) throw new RangeError('Invalid turn radius.')
    this.path = new Path2(points)
    this.offsets = this.path.offsets
    this.length = this.path.length
    this.turns = points.map((_, i) => railTurn(points, i, radius))
  }

  at(distance: number, repeat = false): RailPoint {
    const { index, distance: d, x, y } = this.path.at(distance, repeat)
    const before = this.turns[index], after = this.turns[index + 1]
    if (before && d - this.offsets[index] < before.radius) return this.corner(before, index, d)
    if (after && this.offsets[index + 1] - d < after.radius) return this.corner(after, index + 1, d)
    return [x + .5, y + .5]
  }

  private corner(turn: RailTurn, i: number, distance: number) {
    return pointOnTurn(turn, (distance - this.offsets[i] + turn.radius) / (2 * turn.radius))
  }
}
