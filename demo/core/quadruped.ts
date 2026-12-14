import { stride } from '../../examples/animation-quadruped.js'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

export default function quadruped(demo: DemoContext) {
  const gait = demo.slider('Gait', 0, 2, 1.25, .01), weight = demo.slider('Weight', 0, 100, 93)
  const phase = demo.slider('Stride', 0, 100, 35)
  let turns = 0
  demo.frame(dt => {
    turns += dt * (.6 + .49 * gait())
    const pose = stride(turns + phase() / 100, gait(), weight() / 100)
    const ctx = drawing(demo.canvas, 640, 420)
    ctx.lineCap = 'round'
    const line = (p: Point[], width: number, color: string) => {
      path(ctx, p)
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
    const joint = (p: Point, radius: number, color: string) => {
      ctx.beginPath()
      ctx.arc(...p, radius, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
    }
    for (let i = 0; i < 19; i++) {
      const x = -288 + i * 32 - 32 * (turns * 6 * weight() / 100 % 1)
      line([[x, 146], [x + 12, 146]], 3, '#5982ac')
    }
    ctx.translate(-20, -30 - pose.lift * 162)
    ctx.rotate(-pose.pitch)
    const legs = (offset: number, color: string) => {
      for (const i of [offset, offset + 1]) {
        const fore = i % 2 === 0
        const root: Point = [(fore ? 101 : -94) + (offset ? -12 : 12), offset ? -5 : 5]
        const a = pose.upper[i] + (fore ? -.06 : -.22)
        const b = a + pose.lower[i] + (fore ? .1 : .46)
        const mid: Point = [root[0] + 83 * Math.sin(a), root[1] + 83 * Math.cos(a)]
        const toe: Point = [mid[0] + 78 * Math.sin(b), mid[1] + 78 * Math.cos(b)]
        line([root, mid], 26, color)
        line([mid, toe], 13, color)
        line([[toe[0] - 3, toe[1]], [toe[0] + 10, toe[1]]], 12, '#f5aa58')
        for (const point of [root, mid]) {
          joint(point, 9, '#0c2542')
          joint(point, 4.5, '#ffc77b')
        }
      }
    }
    legs(2, '#226dac')
    line([[-205, 62], [-161, -3], [-105, -15]], 19, '#3185c2')
    line([[-99, -5], [86, -9]], 78, '#208ce4')
    line([[-87, -23], [91, -29], [151, -106]], 39, '#51dded')
    line([[148, -91], [205, -64]], 32, '#64ddea')
    line([[150, -99], [137, -133]], 13, '#46b2ef')
    joint([161, -94], 6, '#102139')
    joint([162, -95], 2.5, '#fff1ce')
    legs(0, '#76e6ff')
    demo.stats({ Gait: gait().toFixed(2), Lift: pose.lift.toFixed(3), Pitch: pose.pitch.toFixed(3) })
  })
}
