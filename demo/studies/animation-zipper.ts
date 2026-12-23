import { pencilCase } from '../../examples/animation-zipper.js'
import type { DemoContext } from '../context.js'
import { oval, paint, wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function pencils(ctx: Pen) {
  plate(ctx, -249, -154, 498, 308, '#1a1d36', 31)
  ctx.clip()
  const palette = ['#fa596e', '#f8974d', '#fac860', '#50c7b2', '#41acd7', '#9171e0']
  for (let i = 0; i < 20; i++) {
    const x = i * 27 - 260, y = -71 - 23 * Math.cos(i * 3)
    const color = palette[i % palette.length]
    plate(ctx, x - 12, y, 24, 274, color, 1)
    plate(ctx, x - 12, y, 6, 274, '#05122f38', 0)
    plate(ctx, x + 5, y, 4, 274, '#ffffff40', 0)
    paint(ctx, [[x - 12, y], [x, y - 42], [x + 12, y]], '#f6cc92')
    paint(ctx, [[x - 4, y - 28], [x, y - 42], [x + 4, y - 28]], color)
  }
}

export default function preview(demo: DemoContext) {
  const opening = demo.slider('Maximum opening', 0, 1, 1, .01)
  timeline(demo, 6, 2.45, (ctx, time) => {
    const open = opening() * (.5 - .5 * Math.cos(time * Math.PI / 3))
    const { slider, teeth } = pencilCase(open)
    ctx.rotate(-.08)
    pencils(ctx)
    ctx.translate(-220, 0)
    for (const sign of [-1, 1]) {
      ctx.save()
      ctx.scale(1, sign)
      const end = teeth.at(-1)!
      ctx.beginPath()
      ctx.moveTo(-30, 2)
      for (const p of teeth) ctx.lineTo(p.along, p.across + 2)
      ctx.lineTo(480, end.across + 24)
      ctx.lineTo(480, 200)
      ctx.lineTo(-30, 200)
      ctx.closePath()
      ctx.fillStyle = wash(ctx, 0, 163, '#224271', '#337da3', '#0d5176')
      ctx.fill()
      ctx.strokeStyle = '#0b293f'
      ctx.lineWidth = 19
      ctx.stroke()
      for (const { along, across, angle } of teeth) {
        ctx.save()
        ctx.translate(along, across)
        ctx.rotate(angle)
        plate(ctx, -2.9, .4, 5.8, 8, '#f4c679', 1.5)
        plate(ctx, -2.7, 18, 5.4, 1.4, '#aeeaff8f', 1)
        ctx.restore()
      }
      ctx.restore()
    }
    const gold = wash(ctx, -20, 20, '#ffe4a0', '#db904a', '#f2b768')
    plate(ctx, slider - 17, -16, 36, 32, gold, 8)
    ctx.translate(slider, 0)
    ctx.rotate(.55 - .85 * open)
    plate(ctx, -6, -8, 67, 16, '#ffd390', 7)
    oval(ctx, [48, 0], 7, 4, '#4e3827')
    demo.stats({ 'Open (%)': Math.round(open * 100), 'Slider position': Math.round(slider) })
  })
}
