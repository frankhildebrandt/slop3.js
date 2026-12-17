import { Spring } from 'slop3.js/animation/spring'
import type { DemoContext } from '../context.js'
import { drawing, type Point } from '../drawing.js'
import { gem, label } from '../studies/blocks.js'
import { plate, trace } from '../studies/scales.js'
import { glow } from './light-drawing.js'
import { stroke } from './route-drawing.js'

const rate = 120, duration = 4

/** Plot a complete response even on the first frame. Warm up a repeating target before sampling it. */
function response(hz: number, damping: number, target: number, repeat: boolean) {
  const spring = new Spring()
  const step = (goal: number, dt: number) => spring.step(goal, dt, hz, damping)
  if (repeat) for (let i = 0; i < 10; i++) {
    step(target, 2)
    step(-target, 2)
  }
  return Array.from({ length: rate * duration + 1 }, (_, i) => {
    const goal = repeat && i >= rate * 2 ? -target : target
    if (i) step(repeat && i > rate * 2 ? -target : target, 1 / rate)
    return { goal, value: spring.value, speed: spring.velocity }
  })
}

/** The trace and the carriage always show the same sample, including after a parameter edit. */
function plot(ctx: CanvasRenderingContext2D, data: ReturnType<typeof response>, index: number) {
  const { value, goal } = data[index]
  const extent = data.reduce((max, point) => Math.max(max, Math.abs(point.value)), 1.18)
  const x = value * 224 / extent, target = goal * 224 / extent
  const background = ctx.createLinearGradient(0, -205, 0, 205)
  background.addColorStop(0, '#193d52')
  background.addColorStop(1, '#081125')
  ctx.fillStyle = background
  ctx.fillRect(-2400, -1200, 4800, 2400)
  plate(ctx, -268, -162, 536, 79, '#04112598', 17)
  stroke(ctx, [[-246, -122], [246, -122]], 5, '#56708b')
  const coil: Point[] = Array.from({ length: 47 }, (_, i) =>
    [-242 + (x + 226) * i / 46, -122 + Math.sin(i * Math.PI / 2) * 13])
  stroke(ctx, coil, 4, '#a8d1dd')
  stroke(ctx, [[target, -164], [target, -81]], 4, gem[4])
  plate(ctx, x - 17, -147, 34, 50, gem[1])
  plate(ctx, x - 12, -142, 24, 40, '#1e888d')
  glow(ctx, [x, -122], 19, gem[1])
  for (let i = 0; i <= 4; i++) {
    const x = 130 * i - 260, y = 46 * i - 45
    stroke(ctx, [[x, -45], [x, 139]], 1.5, '#9cb2eb36')
    stroke(ctx, [[-260, y], [260, y]], 1.5, '#9cb2eb36')
    label(ctx, [x, 164], i + ' s', '#c4d2ec', 17)
  }
  const scale = 91 / extent
  const curve = (key: 'value' | 'goal'): Point[] => data.map((s, i) => [i / rate * 130 - 260, 47 - s[key] * scale])
  ctx.setLineDash([9, 6])
  stroke(ctx, curve('goal'), 3, gem[4])
  ctx.setLineDash([])
  const points = curve('value')
  const cursor = points[index][0]
  stroke(ctx, [[cursor, -51], [cursor, 141]], 2, '#cde4ff7a')
  trace(ctx, points, gem[1], index)
}

export default function springDemo({ canvas, frame, slider, toggle, stats }: DemoContext) {
  const frequency = slider('Frequency (Hz)', .25, 4, 1.35, .05)
  const damping = slider('Damping', .15, 1, .43, .01)
  const target = slider('Target', -1, 1, .8, .05)
  const alternate = toggle('Alternate target', true)
  let data: ReturnType<typeof response>, previous = '', phase = 0
  frame(dt => {
    const inputs = [frequency(), damping(), target(), alternate()] as const
    if (previous !== inputs.join()) {
      previous = inputs.join()
      data = response(...inputs)
      if (!alternate()) phase = 0
    }
    phase = alternate() ? (phase + dt) % duration : Math.min(duration, phase + dt)
    const index = Math.floor(phase * rate)
    plot(drawing(canvas, 620, 386), data, index)
    const { value, goal, speed } = data[index]
    stats({ Target: goal, Position: value, Velocity: speed })
  })
}
