import type { Point3 } from '../frustum.js'

export type CanopyBand = readonly [height: number, radius: number]

interface Profile {
  crown: readonly CanopyBand[]
  trunk?: readonly CanopyBand[]
  sides: 4 | 8
  fronds?: { base: CanopyBand, middle: CanopyBand, tip: CanopyBand, halfWidth: number }
}

function valid([y, r]: CanopyBand) {
  return Number.isFinite(y) && Number.isFinite(r) && r >= 0
}

function check(bands: readonly CanopyBand[]) {
  if (bands.length < 2 || !bands.every((band, i) => valid(band) && (!i || band[0] >= bands[i - 1][0]))) {
    throw new RangeError('Expected at least two finite bands with nonnegative radii, ordered bottom to top.')
  }
}

/** Build unindexed triangles for a faceted crown and optional open trunk. Colors are linear RGB. */
export function canopy({ crown, trunk, sides, fronds }: Profile, color: (height: number, foliage: boolean) => Point3) {
  check(crown)
  if (trunk) check(trunk)
  if (sides !== 4 && sides !== 8) throw new RangeError('Expected four or eight sides.')
  if (fronds && (![fronds.base, fronds.middle, fronds.tip].every(valid) ||
      !Number.isFinite(fronds.halfWidth) || fronds.halfWidth <= 0)) {
    throw new RangeError('Expected finite fronds with positive half width.')
  }
  const walls = crown.length - 1 + (trunk ? trunk.length - 1 : 0)
  const triangles = 2 * (walls * sides + sides - 2) + (fronds ? 8 : 0)
  const positions = new Float32Array(triangles * 9), colors = new Float32Array(positions.length)
  let offset = 0
  const vertex = (point: Point3, foliage: boolean) => {
    positions.set(point, offset)
    colors.set(color(point[1], foliage), offset)
    offset += 3
  }
  const quad = (a: Point3, b: Point3, c: Point3, d: Point3, foliage: boolean) => {
    vertex(a, foliage)
    vertex(b, foliage)
    vertex(c, foliage)
    vertex(a, foliage)
    vertex(c, foliage)
    vertex(d, foliage)
  }
  const ring = ([y, r]: CanopyBand): Point3[] => sides === 4 ?
    [[-r, y, -r], [-r, y, r], [r, y, r], [r, y, -r]] :
    [[-r * .46, y, -r], [-r, y, -r * .46], [-r, y, r * .46], [-r * .46, y, r],
      [r * .46, y, r], [r, y, r * .46], [r, y, -r * .46], [r * .46, y, -r]]
  const cap = (points: Point3[], top: boolean) => {
    for (let i = 1; i + 1 < points.length; i++) {
      vertex(points[0], true)
      vertex(points[top ? i : i + 1], true)
      vertex(points[top ? i + 1 : i], true)
    }
  }
  const volume = (bands: readonly CanopyBand[], foliage: boolean) => {
    let low = ring(bands[0])
    if (foliage) cap(low, false)
    for (const band of bands.slice(1)) {
      const high = ring(band)
      for (let i = 0; i < low.length; i++) {
        const next = (i + 1) % low.length
        quad(low[i], low[next], high[next], high[i], foliage)
      }
      low = high
    }
    if (foliage) cap(low, true)
  }
  if (trunk) volume(trunk, false)
  volume(crown, true)
  if (fronds) {
    const { base: [by, b], middle: [my, m], tip: [ty, t], halfWidth: w } = fronds
    for (const [x, z] of [[-1, 0], [0, -1], [1, 0], [0, 1]]) {
      quad([x * b, by, z * b], [x * m - z * w, my, z * m + x * w],
        [x * t, ty, z * t], [x * m + z * w, my, z * m - x * w], true)
    }
  }
  return { positions, colors }
}
