import { path, type Point } from '../drawing.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'

export type Context = CanvasRenderingContext2D
export const side = 17

/** Two summits on a ridge that drops below sea level. */
export function peaks(lift = 25) {
  return Int16Array.from({ length: side * side }, (_, i) => {
    const x = i % side, z = Math.floor(i / side)
    const hill = (a: number, b: number) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / 13)
    return Math.round(-3 + lift * hill(5, 6) + 20 * hill(11, 9) + Math.cos(z * 1.7 + x * .42))
  })
}

export function polygon(ctx: Context, points: Point[], fill: string, outline = '#091936', weight = 1) {
  path(ctx, points)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = weight
  ctx.strokeStyle = outline
  ctx.stroke()
}

export function board(ctx: Context, width: number, rows: number, ink: (x: number, z: number) => string) {
  fitDiagram(ctx)
  const w = Math.min(540 / width, 336 / rows)
  for (let z = 0; z < rows; z++) for (let x = 0; x < width; x++) {
    ctx.fillStyle = ink(x, z)
    ctx.beginPath()
    ctx.roundRect((x - width / 2) * w + 1, (z - rows / 2) * w + 1, w - 2, w - 2, 3)
    ctx.fill()
  }
  return (x: number, z: number): Point => [(x - width / 2) * w, (z - rows / 2) * w]
}

export function ruler(ctx: Context) {
  fitDiagram(ctx)
  for (let i = -4; i <= 4; i++) stroke(ctx, [[-252, i * 37], [252, i * 37]], 1, '#88aeff35')
  return (x: number, height: number): Point => [(x - 6) * 42, 148 - height * 18.5]
}
