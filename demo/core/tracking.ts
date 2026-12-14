import { focus } from '../../examples/camera-tracking.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, disc, ice, link, rivet } from './instruments.js'

export default function tracking({ canvas, slider, frame, stats }: DemoContext) {
  const strength = slider('Focus', 0, 100, 65)
  const pan = slider('Target angle', -60, 60, 20)
  const eye = [0, 0, 0] as const
  let time = 0
  frame(dt => {
    time += dt
    const angle = pan() * Math.PI / 180 + .46 * Math.cos(time * 1.3)
    const x = Math.sin(angle) * 244, y = -Math.cos(angle) * 244
    const shot = focus(eye, [-150, 0, -200], 2.3)
    const view = shot(strength() * .009, eye, [x, 0, y])
    const ctx = board(canvas)
    ctx.translate(0, 100)
    ctx.strokeStyle = '#6dc4ff7a'
    ctx.setLineDash([4, 9])
    ctx.beginPath()
    ctx.arc(0, 0, 244, -3.13, -.01)
    ctx.stroke()
    link(ctx, 0, 0, x, y, '#ffb55680')
    ctx.setLineDash([])
    ctx.save()
    ctx.rotate(-view.yaw)
    const w = 130 / view.zoom
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(-w, -277)
    ctx.lineTo(w, -277)
    ctx.closePath()
    ctx.fillStyle = '#66e9ff33'
    ctx.fill()
    ctx.strokeStyle = ice
    ctx.stroke()
    link(ctx, -17, -25, 17, -25, cream, 10)
    link(ctx, 0, -19, 0, 13, ice, 48)
    rivet(ctx, 0, 0, 13)
    ctx.restore()
    disc(ctx, x, y, 24, '#ffb55644')
    rivet(ctx, x, y, 14, amber)
    stats({ Yaw: (view.yaw * 180 / Math.PI).toFixed(1) + '°', Zoom: view.zoom.toFixed(2) + '×' })
  })
}
