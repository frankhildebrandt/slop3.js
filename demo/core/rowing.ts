import { blades, stroke } from '../../examples/animation-rowing.js'
import type { DemoContext } from '../context.js'
import { haze, oval } from '../studies/paint.js'
import { link, rivet } from './instruments.js'
import { skiff, wake } from './skiff.js'
import { drawing, path, type Point } from '../drawing.js'

function tip(side: number, sweep: number, lift: number): Point {
  return [side * (45 + 194 * Math.cos(sweep) * Math.cos(lift)), 180 * side * Math.sin(sweep) - 35 * side * lift]
}

export default function rowing(demo: DemoContext) {
  const phase = demo.slider('Stroke', 0, 100, 28), strength = demo.slider('Power', 0, 100, 91)
  const tempo = demo.slider('Strokes/min', 0, 85, 38)
  let turns = 0, distance = 0
  demo.frame(dt => {
    turns += dt * tempo() / 60
    distance += dt * tempo() / 60 * strength() / 100
    const cycle = turns + phase() / 100
    const [left, right] = blades(cycle, strength() / 100)
    const ctx = drawing(demo.canvas, 640, 420)
    ctx.lineCap = 'round'
    wake(ctx, distance, tempo() * strength() / 8500)
    skiff(ctx)
    for (const side of [-1, 1]) {
      const { sweep, lift } = side < 0 ? left : right
      const [x, y] = tip(side, sweep, lift)
      path(ctx, Array.from({ length: 81 }, (_, i) => {
        const p = stroke(side, i / 80, strength() / 100)
        return tip(side, p.sweep, p.lift)
      }))
      ctx.strokeStyle = '#cbffffa8'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 6])
      ctx.stroke()
      ctx.setLineDash([])
      const pin = side * 51, submerged = lift * side < 0
      const u = pin + (x - pin) * .79, v = y * .79
      if (submerged) {
        haze(ctx, [x, y], 48, '#9ffaf4ac')
        for (let i = 0; i < 13; i++) {
          const t = i * 2.4
          oval(ctx, [x + 19 * Math.cos(t), y + 13 * Math.sin(t)], i % 4 + 1, 2, '#cffffecc')
        }
      }
      link(ctx, pin, 0, x + 7, y + 10, '#03213f73', 12)
      link(ctx, side * 10, -y * .22, x, y, '#572d20', 13)
      link(ctx, side * 10, -y * .22, x, y, '#ffc978', 10)
      link(ctx, side * 10, -y * .22 - 2, x, y - 2, '#fff3ce', 3)
      link(ctx, u, v, x, y, submerged ? '#40cfd4' : '#f39239', 21)
      link(ctx, u, v - 4, x, y - 4, submerged ? '#b5ffef' : '#fff3c9', 5)
      rivet(ctx, pin, 0, 9)
    }
    demo.stats({ Sweep: right.sweep.toFixed(2), Lift: right.lift.toFixed(2), Blade: right.lift < 0 ? 'Pull' : 'Recovery' })
  })
}
