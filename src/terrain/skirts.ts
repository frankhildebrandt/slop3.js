import { checkStep } from './grid.js'

interface Point { x: number, y: number, z: number }
interface Edge { span: number, step: number, start?: number, stride?: number }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Emit one quad per gap for double-sided rendering. Extra attributes come from the segment start. Return undefined to leave a hole. */
export function stitchEdge<P extends Point, S extends { height: number }>(
  points: readonly P[], { span, step, start = 0, stride = 1 }: Edge,
  read: (cell: number) => S | undefined, append: (quad: [P, P, P, P], sample: S) => void,
) {
  checkStep(span, step)
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(stride) || start < 0 || stride < 1 ||
      start + span / step * stride >= points.length) throw new RangeError('Incomplete edge.')
  for (let t = 0; t < span; t++) {
    const sample = read(t)
    if (!sample) continue
    const { height } = sample
    if (!Number.isFinite(height)) throw new RangeError('Expected a finite adjacent height.')
    const i = start + Math.floor(t / step) * stride
    const a = points[i], b = points[i + stride]
    const point = (u: number) => ({ ...a, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u) })
    const left = point(t % step / step), right = point((t % step + 1) / step)
    if (Math.abs(left.y - height) < .001 && Math.abs(right.y - height) < .001) continue
    append([{ ...left, y: Math.min(left.y, height) }, { ...right, y: Math.min(right.y, height) },
      { ...right, y: Math.max(right.y, height) }, { ...left, y: Math.max(left.y, height) }], sample)
  }
}
