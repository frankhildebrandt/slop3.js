import type { Point3 } from '../frustum.js'
import { unit } from './section-frame.js'

interface Section { at: Point3, normal: Point3 }

/** Sample a Y-up curve from 0 to 1 with a horizontal unit normal at each section. */
export function offsetCurve(point: (t: number) => Point3, segments: number, step = .002): Section[] {
  if (!Number.isSafeInteger(segments) || segments < 1 || !(step > 0 && step <= 1)) {
    throw new RangeError('Expected a positive segment count and a sampling step in (0, 1].')
  }
  return Array.from({ length: segments + 1 }, (_, i) => {
    const t = i / segments
    const [ax, , az] = point(Math.max(0, t - step))
    const [bx, , bz] = point(Math.min(1, t + step))
    return { at: [...point(t)], normal: unit(-(bz - az), 0, bx - ax) }
  })
}

/** Shift sideways by a signed distance, with an optional vertical lift. */
export function offsetPoint({ at, normal }: Section, distance: number, lift = 0): [number, number, number] {
  return [at[0] + normal[0] * distance, at[1] + lift, at[2] + normal[2] * distance]
}
