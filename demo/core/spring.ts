import { Spring } from 'slop3.js/animation/spring'
import type { DemoContext } from '../context.js'
import { drawing, path, type Point } from '../drawing.js'

type Sample = { time: number, target: number, value: number }

/** Plot four seconds of actual samples independently of the refresh rate. */
function graph(ctx: CanvasRenderingContext2D, samples: Sample[], time: number, extent: number) {
  ctx.save()
  ctx.translate(0, 58)
  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#ced9ee'
  for (let i = -2; i <= 2; i++) {
    path(ctx, [[-290, 54 * i], [290, 54 * i]])
    ctx.stroke()
  }
  for (const field of ['target', 'value'] as const) {
    ctx.strokeStyle = field === 'value' ? '#2056f4' : '#eb701d'
    ctx.setLineDash(field === 'value' ? [] : [7, 6])
    ctx.lineWidth = field === 'value' ? 4 : 2.5
    path(ctx, samples.map((s): Point => [290 + (s.time - time) * 145, -s[field] * 108 / extent]))
    ctx.stroke()
  }
  ctx.restore()
}

export default function springDemo({ canvas, frame, slider, toggle, stats }: DemoContext) {
  const frequency = slider('Frequency (Hz)', .25, 4, 1.35, .05)
  const damping = slider('Damping', .15, 1, .43, .01)
  const target = slider('Target', -1, 1, .8, .05)
  const alternate = toggle('Alternate target', !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pause = toggle('Pause', false)
  const motion = new Spring()
  const samples: Sample[] = []
  let time = 0
  frame(dt => {
    const goal = alternate() && time % 4 >= 2 ? -target() : target()
    if (!pause() || !samples.length) {
      time += dt
      samples.push({ time, target: goal, value: motion.step(goal, dt, frequency(), damping()) })
      while (samples[0].time < time - 4) samples.shift()
    }
    const ctx = drawing(canvas, 680, 440)
    const extent = samples.reduce((bound, sample) => Math.max(bound, Math.abs(sample.value)), 1.35)
    const scale = 270 / extent
    ctx.strokeStyle = '#bacbe6'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    path(ctx, [[-290, -133], [290, -133]])
    ctx.stroke()
    ctx.strokeStyle = '#eb701d'
    ctx.setLineDash([6, 5])
    ctx.lineWidth = 3
    path(ctx, [[goal * scale, -177], [goal * scale, -89]])
    ctx.stroke()
    ctx.setLineDash([])
    ctx.beginPath()
    ctx.roundRect(motion.value * scale - 22, -155, 44, 44, 11)
    ctx.fillStyle = '#2056f4'
    ctx.fill()
    graph(ctx, samples, time, extent)
    stats({ Target: goal, Position: motion.value, Velocity: motion.velocity })
  })
}
