import { blades, stroke } from '../../examples/animation-rowing.js'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

function tip(side: number, sweep: number, lift: number): Point {
  return [side * (45 + 194 * Math.cos(sweep) * Math.cos(lift)), 180 * side * Math.sin(sweep) - 35 * side * lift]
}

export default function rowing(demo: DemoContext) {
  const phase = demo.slider('Stroke', 0, 100, 28), strength = demo.slider('Power', 0, 100, 91)
  const tempo = demo.slider('Strokes/min', 0, 85, 38)
  let turns = 0
  demo.frame(dt => {
    turns += dt * tempo() / 60
    const cycle = turns + phase() / 100
    const [left, right] = blades(cycle, strength() / 100)
    const ctx = drawing(demo.canvas, 640, 420)
    ctx.lineCap = 'round'
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath()
        ctx.moveTo(side * 14, -164)
        ctx.quadraticCurveTo(side * (51 + 22 * i + .4 * tempo()), -46, side * (70 + (.38 * tempo() + 23) * i), 187)
        ctx.strokeStyle = '#49c5ff45'
        ctx.lineWidth = 2
        ctx.stroke()
      }
    }
    ctx.beginPath()
    ctx.moveTo(0, -182)
    ctx.bezierCurveTo(68, -110, 70, 78, 27, 160)
    ctx.quadraticCurveTo(0, 173, -27, 160)
    ctx.bezierCurveTo(-70, 78, -68, -110, 0, -182)
    ctx.fillStyle = '#b44e37'
    ctx.fill()
    ctx.lineWidth = 7
    ctx.strokeStyle = '#ffd17a'
    ctx.stroke()
    for (const y of [-90, -50, 11, 77, 126]) {
      ctx.fillStyle = '#f5af64'
      ctx.fillRect(-36, y, 72, 9)
    }
    for (const side of [-1, 1]) {
      const { sweep, lift } = side < 0 ? left : right
      const [x, y] = tip(side, sweep, lift)
      path(ctx, Array.from({ length: 81 }, (_, i) => {
        const p = stroke(side, i / 80, strength() / 100)
        return tip(side, p.sweep, p.lift)
      }))
      ctx.strokeStyle = '#83dffa'
      ctx.lineWidth = 2
      ctx.stroke()
      path(ctx, [[side * 10, -y * .2], [side * 45, 0], [x, y]])
      ctx.lineWidth = 8
      ctx.strokeStyle = '#ffe3a3'
      ctx.stroke()
      path(ctx, [[x * .83 + side * 7, y * .79], [x, y]])
      ctx.lineWidth = 20
      ctx.strokeStyle = lift * side < 0 ? '#39d3ed' : '#ffb45d'
      ctx.stroke()
    }
    demo.stats({ Sweep: right.sweep.toFixed(2), Lift: right.lift.toFixed(2), Blade: right.lift < 0 ? 'Pull' : 'Recovery' })
  })
}
