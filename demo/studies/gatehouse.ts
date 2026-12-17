import { hashAt } from 'slop3.js/terrain/noise'
import { stroke } from '../core/route-drawing.js'
import { alpine } from './alpine.js'
import { haze, wash, type Pen } from './paint.js'
import { plate } from './scales.js'

/** One beveled stone per stored cell. Leave the openings clear all the way to the mountain pass. */
export function gatehouse(ctx: Pen, columns: number, rows: number, cells: Iterable<number>) {
  alpine(ctx, true)
  const step = Math.min(512 / columns, 320 / rows)
  const floor = 156
  ctx.fillStyle = wash(ctx, floor, floor + 46, '#baaab1', '#5a4f6c', '#0b152d')
  ctx.fillRect(-1200, floor, 2400, 960)
  const ink = ['#566386', '#556082', '#525479', '#454c70', '#3f496d']
  for (const i of cells) {
    const row = Math.floor(i / columns)
    const x = (i % columns - columns / 2) * step, y = floor - (row + 1) * step
    const cap = row === rows - 1
    const color = ink[Math.floor(hashAt(i, 2, 0, 7) * ink.length)]
    plate(ctx, x - .5, y - .5, step + 1, step + 1, '#1b1b38', 0)
    plate(ctx, x + .5, y + .5, step - 1, step - 1, cap ? '#a67452' : color, 2.4)
    plate(ctx, x + 1, y + 1, step - 2, cap ? 4 : 2, cap ? '#fee09f' : '#aca7b9', 1)
    plate(ctx, x + 1, y + 2, 2, step - 4, '#dfdbd838', 1)
    plate(ctx, x + 1, y + step - 4, step - 2, 3, '#080d2c75', 1)
    if (row === 1 || row === rows - 2) {
      plate(ctx, x + 1, y + 5, step - 2, 3, '#dea453', 1)
    }
  }
  ctx.fillStyle = wash(ctx, floor - 52, floor, '#090d2700', '#090d2779')
  ctx.fillRect(-1200, floor - 52, 2400, 52)
  for (const side of [-1, 1]) {
    const x = side * (columns * step / 2 + 17)
    stroke(ctx, [[x, floor], [x, 84]], 5, '#251c31')
    plate(ctx, x - 9, 69, 18, 30, '#282236', 3)
    plate(ctx, x - 6, 73, 12, 20, '#ffa23c', 3)
    plate(ctx, x - 3, 73, 6, 18, '#fffec3', 2)
    haze(ctx, [x, 82], 63, '#ffb431ba')
  }
}
