import { noise } from 'slop3.js/terrain/noise'
import type { Point } from '../drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { relief } from '../terrain/survey.js'
import type { Pen } from './paint.js'

/** One relief for the survey overlays. Keep the underlying coastline stationary while controls move. */
function chart() {
  return relief(1080, 704, (x, y) => {
    const u = x / 256, v = y / 256
    return noise(u, v, 93) + noise(u * 3, v * 3, 5) * .34 + noise(u * 10, v * 10, 8) * .14
      + noise(u * 26, v * 26, 55) * .06 + noise(u * 64, v * 64, 5) * .024 - .72
  })
}

let tile: HTMLCanvasElement | undefined

export function atlas(ctx: Pen, zoom = 1, pivot = 0) {
  tile ??= chart()
  ctx.save()
  ctx.fillStyle = '#061b2b'
  ctx.fillRect(-2400, -1800, 4800, 3600)
  ctx.translate(pivot * (1 - zoom), 0)
  ctx.scale(zoom, zoom)
  const { a, e, f } = ctx.getTransform()
  const w = Math.max(e, ctx.canvas.width - e) / a, h = f / a
  const cols = Math.round(w / 1040), rows = Math.round(h / 678)
  for (let y = -rows; y <= rows; y++) {
    for (let x = -cols; x <= cols; x++) {
      ctx.save()
      ctx.translate(x * 1040, y * 678)
      ctx.scale(x % 2 ? -1 : 1, y % 2 ? -1 : 1)
      ctx.drawImage(tile, -520, -339, 1040, 678)
      ctx.restore()
    }
  }
  ctx.fillStyle = '#04122659'
  ctx.fillRect(-w, -h, w * 2, h * 2)
  for (let d = 0; d <= Math.max(w, h); d += 48) {
    for (const p of d ? [-d, d] : [0]) {
      stroke(ctx, [[p, -h], [p, h]], 1, '#e3dcaf29')
      stroke(ctx, [[-w, p], [w, p]], 1, '#e3dcaf29')
    }
  }
  ctx.restore()
  const shade = ctx.createRadialGradient(0, 0, 105, 0, 0, 342)
  shade.addColorStop(0, '#03102600')
  shade.addColorStop(1, '#031026b8')
  ctx.fillStyle = shade
  ctx.fillRect(-2400, -1800, 4800, 3600)
}

export function rail(ctx: Pen, route: Point[]) {
  stroke(ctx, route, 24, '#0b1528b5')
  ctx.save()
  ctx.setLineDash([2, 9])
  stroke(ctx, route, 9, '#b48f6b')
  ctx.restore()
  stroke(ctx, route, 13, '#94a1a7')
  stroke(ctx, route, 8.5, '#26334a')
}

export function waypoint(ctx: Pen, p: Point, color: string) {
  marker(ctx, p, 11, '#081929')
  marker(ctx, p, 8.3, color)
  marker(ctx, p, 3.8, '#172236')
}
