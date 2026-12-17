import { stride } from '../../examples/animation-quadruped.js'
import type { DemoContext } from '../context.js'
import { drawing, type Point } from '../drawing.js'
import { hangar, platform } from '../studies/hangar.js'
import { haze, oval, paint, wash, type Pen } from '../studies/paint.js'
import { plate } from '../studies/scales.js'
import { amber, cream, ice, ink, link, rivet, strut } from './instruments.js'
import { stroke } from './route-drawing.js'

function body(ctx: Pen) {
  stroke(ctx, [[-205, 62], [-161, -3], [-105, -15]], 23, ink)
  stroke(ctx, [[-205, 62], [-161, -3], [-105, -15]], 14, '#688799')
  plate(ctx, -131, -46, 246, 78, ink, 32)
  plate(ctx, -122, -50, 233, 72, wash(ctx, -50, 22, '#fff3d4', '#b6dadd', '#5387a6'), 32)
  plate(ctx, -66, -28, 124, 38, '#0f2c40', 12)
  for (let x = -56; x <= 46; x += 16) {
    plate(ctx, x, -21, 8, 24, '#0a1422')
    plate(ctx, x, -21, 8, 12, amber)
  }
  strut(ctx, [82, -11], [147, -99], amber, 42)
  paint(ctx, [[139, -91], [129, -144], [157, -101]], ice)
  link(ctx, 148, -97, 203, -64, ink, 47)
  link(ctx, 148, -101, 203, -68, cream, 36)
  link(ctx, 157, -92, 192, -75, ink, 21)
  link(ctx, 161, -94, 180, -85, ice, 7)
  link(ctx, 207, -76, 195, -56, '#496580', 13)
  haze(ctx, [168, -92], 26, '#71fff9aa')
}

export default function quadruped(demo: DemoContext) {
  const gait = demo.slider('Gait', 0, 2, 1.25, .01), weight = demo.slider('Weight', 0, 100, 93)
  const phase = demo.slider('Stride', 0, 100, 35)
  let turns = 0, travel = 0
  demo.frame(dt => {
    const step = dt * (.6 + .49 * gait())
    turns += step
    travel = (travel + step * 2 * weight() / 100) % 1
    const pose = stride(turns + phase() / 100, gait(), weight() / 100)
    const ctx = drawing(demo.canvas, 620, 430)
    hangar(ctx)
    platform(ctx, -840 - 84 * travel, 147, 1680)
    oval(ctx, [0, 145], 166 - pose.lift * 260, 8, '#02081aad')
    ctx.translate(-10, -26 - pose.lift * 162)
    ctx.rotate(-pose.pitch)
    for (const far of [2, 0]) {
      if (!far) body(ctx)
      for (const i of [far, far + 1]) {
        const fore = i % 2 === 0
        const root: Point = [(fore ? 98 : -94) + (far ? -12 : 12), far ? -5 : 5]
        const a = pose.upper[i] + (fore ? -.06 : -.22)
        const b = a + pose.lower[i] + (fore ? .1 : .46)
        const mid: Point = [root[0] + 83 * Math.sin(a), root[1] + 83 * Math.cos(a)]
        const toe: Point = [mid[0] + 78 * Math.sin(b), mid[1] + 78 * Math.cos(b)]
        const color = far ? '#41687a' : ice
        strut(ctx, root, mid, color, 31)
        strut(ctx, mid, toe, far ? '#43758b' : cream, 17)
        link(ctx, toe[0] - 4, toe[1], toe[0] + 10, toe[1], ink, 18)
        link(ctx, toe[0] - 4, toe[1], toe[0] + 10, toe[1], amber, 10)
        rivet(ctx, ...root, 18, color)
        rivet(ctx, ...mid, 11, amber)
      }
    }
    demo.stats({ Gait: gait().toFixed(2), Lift: pose.lift.toFixed(3), Pitch: pose.pitch.toFixed(3) })
  })
}
