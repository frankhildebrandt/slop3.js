import { hashAt } from 'slop3.js/terrain/noise'
import { plate } from './scales.js'
import { stroke } from '../core/route-drawing.js'
import { haze, oval, paint, wash, type Pen } from './paint.js'

/** Backlight an understory with shafts between distant trunks. */
export function glen(ctx: Pen, floor: number) {
  const width = Math.ceil(ctx.canvas.width / (2 * ctx.getTransform().a)) + 48
  ctx.fillStyle = wash(ctx, -210, floor, '#09192b', '#265956', '#739d7c', '#205564')
  ctx.fillRect(-width, -1600, 2 * width, 3200)
  haze(ctx, [-106, -139], 265, '#f2eb96e6')
  for (let i = -width; i < width; i += 13) {
    const n = hashAt(i, 2, 0, 10), x = i + n * 18
    stroke(ctx, [[x, floor], [x + 14 * Math.sin(i), -670]], n * 16 + 3, '#0f2a3845')
    for (let j = 0; j < 5; j++) {
      const y = -247 + hashAt(i, j, 1, 5) * 114
      oval(ctx, [x, y], 4 + 39 * hashAt(i, j, 2, 7), 21, '#07313c55')
    }
    const y = floor - 72 * hashAt(i, 1, 2, 3)
    paint(ctx, [[x - 37, floor], [x, y], [x + 15, floor]], '#0b2f3c55')
  }
  for (let i = 0; i < 13; i++) {
    const x = -168 + hashAt(i, 1, 0, 3) * 153
    paint(ctx, [[x, -240], [x + i * 2.4, -240], [x + 223, floor], [x + 146, floor]],
      wash(ctx, -212, floor, '#fffdbc25', '#ffed9600'))
  }
  ctx.fillStyle = wash(ctx, floor, floor + 74, '#1f4a43', '#051b2b')
  ctx.fillRect(-width, floor, 2 * width, 1700)
}

/** The measured canopy forms the lower edge of the leaves above each column. */
export function tree(ctx: Pen, x: number, floor: number, canopy: number) {
  const trunk = ctx.createLinearGradient(x - 9, 0, x + 9, 0)
  trunk.addColorStop(0, '#926348')
  trunk.addColorStop(.31, '#492f32')
  trunk.addColorStop(1, '#201b2b')
  paint(ctx, [[x - 19, floor], [x - 7, floor - 25], [x - 5, canopy - 4],
    [x + 6, canopy - 4], [x + 9, floor - 25], [x + 18, floor]], trunk)
  for (const sign of [-1, 1]) {
    stroke(ctx, [[x, canopy + Math.max(0, Math.min(37, floor - canopy))], [x + 26 * sign, canopy - 7]], 5, '#332835')
  }
  for (let i = 0; i < 86; i++) {
    const u = hashAt(x, i, 0, 3) * 2 - 1
    const v = hashAt(x, i, 0, 4)
    const y = canopy - 8 - (1 - u * u) * 32 * v
    const shade = Math.round(13 + 19 * v + 21 * v * v)
    oval(ctx, [x + 42 * u, y], 6 + (i % 7), 5 + i % 4, 'hsl(' + (162 - 57 * v) + ' 44% ' + shade + '%)')
  }
}

/** Keep each planting cell distinct and put the roots on the top face of the soil. */
export function turf(ctx: Pen, count: number, width: number, y: number) {
  glen(ctx, y - 28)
  const soil = wash(ctx, y + 22, y + 52, '#425830', '#402f30', '#17232c')
  const moss = wash(ctx, y - 19, y + 23, '#36543c', '#749441', '#355b36')
  for (let i = 0; i < count; i++) {
    const x = (i - count / 2) * width
    oval(ctx, [x + width / 2, y + 43], width * .74, 12, '#0417229c')
    plate(ctx, x + 1, y - 19, width - 2, 67, soil, 5)
    plate(ctx, x + 1, y - 21, width - 2, 46, moss, 6)
    for (let j = 0; j < 80; j++) {
      const px = x + 6 + hashAt(i, j, 2, 4) * (width - 12)
      const py = y - 18 + hashAt(i, j, 3, 5) * 61
      const light = py < y + 24 ? '#bbda627d' : '#f5bc6442'
      oval(ctx, [px, py], 1 + j % 4, .9 + j % 2, j % 3 ? '#151e2138' : light)
    }
  }
}
