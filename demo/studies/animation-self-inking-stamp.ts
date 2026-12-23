import { librarySlip } from '../../examples/animation-self-inking-stamp.js'
import type { DemoContext } from '../context.js'
import { oval, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function ticket(ctx: Pen, x: number, printed: boolean) {
  ctx.save()
  ctx.translate(x, 97)
  plate(ctx, -174, 0, 348, 62, '#ffe8b6', 3)
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      plate(ctx, sign * 118, 4 + 8 * i, 2, 3, '#826653', 0)
    }
    for (let i = 0; i < 10; i++) {
      plate(ctx, sign * (132 + i * 3.5), 10, 1 + .6 * (i % 3), 41, '#514645', 0)
    }
  }
  if (printed) {
    ctx.translate(0, 31)
    ctx.rotate(-.05)
    ctx.strokeStyle = ctx.fillStyle = '#ae2838'
    ctx.lineWidth = 3
    ctx.strokeRect(-85, -19, 170, 38)
    ctx.textAlign = 'center'
    ctx.font = 'bold 22px monospace'
    ctx.fillText('RETURNED', 0, 8)
  }
  ctx.restore()
}

export default function preview(demo: DemoContext) {
  const stroke = demo.slider('Stroke (%)', 20, 100, 100, 1)
  timeline(demo, 4.65, 1.15, (ctx, time) => {
    const { angle, drop, travel, printed, offset, contact } = librarySlip(time, stroke() / 100)
    plate(ctx, -292, 140, 584, 31, '#304265')
    for (const sign of [-1, 1]) {
      plate(ctx, sign * 248 - 15, -100, 30, 240, '#557b9b')
      plate(ctx, sign * 248 - 3, -95, 6, 193, '#9cccec')
    }
    ticket(ctx, offset, printed)
    ticket(ctx, offset - 570, false)
    const copper = wash(ctx, -184 + travel, -121 + travel, '#ffe499', '#e59443', '#ad4434')
    plate(ctx, -115, -184 + travel, 230, 60, copper, 23)
    for (const sign of [-1, 1]) {
      plate(ctx, sign * 92 - 10, -144 + travel, 20, 96, '#f5ae58', 8)
    }
    plate(ctx, -234, -89, 468, 16, '#43527d')
    plate(ctx, -60, -79, 120, 12, '#a02b50', 2)
    ctx.translate(0, drop - 67)
    plate(ctx, -100, -5, 200, 10, '#7b8aac')
    ctx.rotate(angle)
    plate(ctx, -42, -11, 84, 22, '#a5c7d9', 3)
    plate(ctx, -42, -11, 84, 6, '#df455b', 1)
    oval(ctx, [0, 0], 5, 5, '#394366')
    demo.stats({ 'Turn (°)': Math.round(angle * 180 / Math.PI), Contact: contact ? 'Paper' : 'Clear' })
  })
}
