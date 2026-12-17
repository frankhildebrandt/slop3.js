import { stroke } from '../core/route-drawing.js'
import { fitDiagram } from '../core/light-drawing.js'
import { polygon, type Context } from '../terrain/drawing.js'
import type { Point } from '../drawing.js'

export const gem = ['#305180', '#74e4d0', '#5d9aff', '#e589ce', '#ffcb77', '#af9bff', '#68ddff']

export function label(ctx: Context, [x, y]: Point, text: string, ink = '#f3f8ff', size = 17) {
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '600 ' + size + 'px ui-monospace, monospace'
  ctx.fillStyle = ink
  ctx.fillText(text, x, y)
}

/** Project a small isometric grid around its centre. */
export function project(ctx: Context, side: number, step: number, down = 32) {
  fitDiagram(ctx)
  return (x: number, y: number, z: number): Point =>
    [(x - z) * step, down + ((x + z - side) * .48 - y) * step]
}

type Project = ReturnType<typeof project>

/** Use the same projection for a flat block and for a sloping cell with four independent heights. */
export function block(ctx: Context, at: Project, x: number, y: number, z: number, color: string,
  height = 1, corners?: ArrayLike<number>) {
  const a = at(x, y + (corners?.[0] ?? height), z)
  const b = at(x + 1, y + (corners?.[1] ?? height), z)
  const c = at(x + 1, y + (corners?.[3] ?? height), z + 1)
  const d = at(x, y + (corners?.[2] ?? height), z + 1)
  const foot = at(x + 1, y, z + 1)
  const left = [d, c, foot, at(x, y, z + 1)]
  const right = [b, c, foot, at(x + 1, y, z)]
  polygon(ctx, left, color)
  polygon(ctx, left, '#071d4554')
  polygon(ctx, right, color)
  polygon(ctx, right, '#060e338a')
  polygon(ctx, [a, b, c, d], color)
  stroke(ctx, [d, c, b], 1.4, '#e1fbff66')
}
