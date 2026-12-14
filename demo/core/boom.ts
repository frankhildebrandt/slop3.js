import { chase } from '../../examples/camera-boom.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, disc, ice, ink, link, rivet } from './instruments.js'

export default function boom({ canvas, slider, frame, stats }: DemoContext) {
  const wall = slider('Clearance', .3, 5, 3.2, .05)
  const arm = slider('Boom length', 1, 5, 4.7, .1)
  let time = 0, distance = arm()
  let follow = chase(distance, 1.27)
  frame(dt => {
    time += dt
    if (distance !== arm()) {
      distance = arm()
      follow = chase(distance, 1.27)
    }
    const limit = wall() + .35 * Math.sin(time * 1.6)
    const [, y, z] = follow([0, 0, 0], 0, dt, p => p[2] + .16 < limit)
    const ctx = board(canvas)
    ctx.translate(-194, 52)
    link(ctx, -300, 83, 900, 83, '#487b99', 5)
    ctx.fillStyle = '#375679'
    const edge = limit * 86
    ctx.fillRect(edge, -220, 78, 300)
    for (let v = -208; v < 80; v += 32) link(ctx, edge + 10, v + 22, edge + 68, v - 4, '#162a48', 6)
    link(ctx, edge, -219, edge, 80, amber, 5)
    link(ctx, 0, 33, 0, 77, ice, 27)
    disc(ctx, 0, 0, 26, ice)
    disc(ctx, -13, -4, 6, ink)
    ctx.setLineDash([5, 10])
    link(ctx, 0, 0, distance * 86, -1.27 * 86, '#f6fcffa8', 3)
    ctx.setLineDash([])
    link(ctx, 0, 0, z * 86, -y * 86, cream, 6)
    rivet(ctx, 0, 0, 9)
    ctx.translate(z * 86, -y * 86)
    ctx.rotate(-Math.atan2(y, z))
    link(ctx, -28, 0, -5, 0, cream, 24)
    link(ctx, -8, 0, 20, 0, amber, 39)
    disc(ctx, 4, 0, 8, ink)
    stats({ Extension: Math.hypot(y, z).toFixed(2) + ' m', Mode: z ? 'Follow' : 'First person' })
  })
}
