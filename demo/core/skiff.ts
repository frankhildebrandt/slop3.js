import { hashAt } from 'slop3.js/terrain/noise'
import { haze, oval, wash, type Pen } from '../studies/paint.js'
import { plate } from '../studies/scales.js'
import { stroke } from './route-drawing.js'

/** In the boat's frame of reference, foam moves aft at the stroke rate. */
export function wake(ctx: Pen, turns: number, power: number) {
  ctx.fillStyle = wash(ctx, -273, 260, '#258d9a', '#0b667c', '#134164', '#082a4a')
  ctx.fillRect(-2400, -1800, 4800, 3600)
  haze(ctx, [-203, -182], 271, '#f4ffa353')
  for (let i = 0; i < 468; i++) {
    const x = 1320 * (hashAt(i, 2, 0, 5) - .5)
    const y = (hashAt(i, 1, 0, 8) * 1140 + turns * 128) % 1140 - 570
    const width = 8 + 62 * hashAt(i, 0, 0, 65)
    const bright = Math.sin(i + .008 * y) + .21 * Math.cos(turns * 6 + i) > .91
    oval(ctx, [x, y], width / 2, .5 + i % 4, bright ? '#eafff646' : '#71cfdd21')
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      ctx.beginPath()
      ctx.moveTo(side * 5, -168)
      ctx.quadraticCurveTo(side * (79 + i * 12), -84, side * (60 + (12 + power * 27) * i), 418)
      ctx.lineWidth = i === 1 ? 7 : 2
      ctx.strokeStyle = i % 2 ? '#c1fdfb55' : '#76fefb77'
      ctx.setLineDash([6 + 4 * i, 3.5 * i])
      ctx.lineDashOffset = -turns * 120
      ctx.stroke()
    }
  }
  ctx.setLineDash([])
}

export function skiff(ctx: Pen) {
  const hull = new Path2D()
  hull.moveTo(0, -182)
  hull.bezierCurveTo(68, -110, 70, 78, 27, 160)
  hull.quadraticCurveTo(0, 173, -27, 160)
  hull.bezierCurveTo(-70, 78, -68, -110, 0, -182)
  ctx.save()
  ctx.translate(9, 12)
  ctx.lineWidth = 27
  ctx.strokeStyle = '#02192f82'
  ctx.stroke(hull)
  ctx.restore()
  ctx.fillStyle = '#3e1b1a'
  ctx.fill(hull)
  ctx.save()
  ctx.clip(hull)
  for (let i = -5; i <= 5; i++) {
    const x = i * 10
    plate(ctx, x - 4.5, -184, 9.5, 360, i % 2 ? '#98442c' : '#bd673a')
    plate(ctx, x - 4, -184, 1.7, 360, '#ffc37d66')
  }
  for (const y of [-96, -50, 32, 90, 132]) {
    plate(ctx, -54, y + 7, 108, 16, '#442216da')
    plate(ctx, -54, y, 108, 16, wash(ctx, y, y + 16, '#ffe494', '#e9934b', '#a6492e'))
    for (const x of [-29, 29]) oval(ctx, [x, y + 7], 2.4, 2.4, '#64381c')
  }
  ctx.restore()
  for (const [width, ink] of [[15, '#652719'], [10, '#ffdcc0'], [5, '#d98233']] as const) {
    ctx.lineWidth = width
    ctx.strokeStyle = ink
    ctx.stroke(hull)
  }
  stroke(ctx, [[0, -164], [0, -112]], 9, '#ffe3bd')
  oval(ctx, [0, -116], 9, 9, '#2b3340')
  oval(ctx, [0, -117], 5, 5, '#f5bc63')
}
