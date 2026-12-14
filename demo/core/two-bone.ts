import { knee } from '../../examples/animation-two-bone.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, disc, ice, ink, link, rivet } from './instruments.js'

export default function twoBone({ canvas, slider, frame, stats }: DemoContext) {
  const reach = slider('Foot position', -170, 195, 87)
  const length = slider('Link length', 70, 145, 123)
  let time = 0
  frame(dt => {
    time += dt
    const ctx = board(canvas)
    const drop = 180 + 38 * Math.sin(time * 1.7)
    const bone = length(), x = reach()
    const joint = knee(x, drop, bone)
    ctx.translate(-33, -118)
    ctx.setLineDash([4, 8])
    ctx.beginPath()
    ctx.arc(0, 0, 2 * bone, .35, Math.PI - .35)
    ctx.lineWidth = 2
    ctx.strokeStyle = '#b4fdff77'
    ctx.stroke()
    link(ctx, 0, 0, x, drop, '#fff6db86')
    ctx.setLineDash([])
    disc(ctx, x, drop, 14, '#ff694b')
    disc(ctx, x, drop, 6, ink)
    link(ctx, -45, 0, 45, 0, cream, 15)
    for (const [u, v, color] of [[0, 0, ice], [joint.toeX, -joint.toeY, amber]] as const) {
      link(ctx, u, v, joint.x, -joint.y, ink, 32)
      link(ctx, u, v, joint.x, -joint.y, color, 26)
      link(ctx, u, v, joint.x, -joint.y, ink, 7)
      rivet(ctx, u, v, 14, color)
    }
    rivet(ctx, joint.x, -joint.y, 21, cream)
    stats({ Bend: Math.round(joint.bend * 180 / Math.PI) + '°',
      Reach: Math.hypot(x, drop) > 2 * bone ? 'Clamped' : 'On target' })
  })
}
