import { hull } from '../../examples/animation-buoyancy.js'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

export default function buoyancyDemo({ canvas, frame, slider, stats }: DemoContext) {
  const height = slider('Swell', 0, 2.4, 1.5, .05)
  const offset = slider('Position', -8, 8, -2, .1)
  let time = 2.4
  frame(dt => {
    time += dt
    const state = { direction: [1, 0], phase: [time, time * 1.56], swell: height(), windOffset: [0, 0] } as const
    const ctx = drawing(canvas, 640, 420)
    const sky = ctx.createLinearGradient(0, -230, 0, 130)
    sky.addColorStop(0, '#689fe3')
    sky.addColorStop(1, '#ffe2ac')
    ctx.fillStyle = sky
    ctx.fillRect(-1000, -700, 2000, 1400)
    ctx.fillStyle = '#fffad4'
    ctx.beginPath()
    ctx.arc(161, -85, 48, 0, Math.PI * 2)
    ctx.fill()
    const boat = hull(offset(), 0, state)
    for (let layer = -4; layer <= 2; layer++) {
      if (layer === 0) {
        ctx.save()
        ctx.translate(offset() * 26, 60 - boat.height * 26)
        ctx.rotate(-boat.pitch)
        for (const [color, shape] of [
          ['#263452', [[-65, -18], [67, -23], [43, 9], [-46, 12]]],
          ['#fc603d', [[-9, -145], [-9, -26], [-62, -26]]],
          ['#fffde5', [[-5, -133], [58, -32], [-4, -29]]],
          ['#163354', [[-12, -157], [-8, -157], [-8, -12], [-12, -12]]],
          ['#ffcd44', [[-12, -157], [-39, -150], [-12, -144]]],
        ] as const) {
          ctx.fillStyle = color
          path(ctx, [...shape])
          ctx.fill()
        }
        ctx.restore()
      }
      const points: Point[] = []
      for (let x = -41; x <= 41; x += .18) {
        const y = hull(x, layer * 3, state).height
        points.push([x * 26, 60 - y * 26 + layer * 20])
      }
      path(ctx, [...points, [1200, 760], [-1200, 760]])
      ctx.fillStyle = ['#79bac8', '#53b6c7', '#449fc1', '#2687ad', '#07759cbf', '#0d6392', '#084676'][layer + 4]
      ctx.fill()
      ctx.lineWidth = layer === 0 ? 3 : 1
      ctx.strokeStyle = layer === 0 ? '#bdfdfb' : '#abeaff66'
      ctx.stroke()
    }
    stats({ Height: boat.height.toFixed(2) + ' m', Pitch: Math.round(boat.pitch * 180 / Math.PI) + '°' })
  })
}
