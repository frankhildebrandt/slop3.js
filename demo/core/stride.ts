import { foot } from '../../examples/animation-stride.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, ice, ink, link, rivet } from './instruments.js'

export default function stride({ canvas, slider, frame, stats }: DemoContext) {
  const span = slider('Step length', 110, 344, 292)
  const lift = slider('Clearance', 20, 170, 125)
  let phase = .78
  frame(dt => {
    phase = (phase + dt * .64) % 1
    const ctx = board(canvas)
    ctx.translate(0, 57)
    link(ctx, -280, 42, 280, 42, '#6ec9f09e', 3)
    const step = (t: number) => foot(t, span() / 2, lift())
    for (let n = 0; n < 72; n++) {
      const { x, y } = step(n / 72)
      rivet(ctx, x, -y, 3, y > 0 ? ice : amber)
    }
    const { x, y, pitch } = step(phase)
    ctx.translate(x, -y)
    ctx.rotate(pitch)
    link(ctx, 0, -38, 0, 0, cream, 29)
    link(ctx, -17, 17, 49, 17, ink, 51)
    link(ctx, -17, 15, 49, 15, amber, 40)
    link(ctx, -27, 34, 60, 34, cream, 10)
    link(ctx, 21, -1, 17, 13, ink, 5)
    link(ctx, 34, -1, 30, 13, ink, 5)
    rivet(ctx, 0, 0, 13, ice)
    stats({ Phase: y > 0 ? 'Swing' : 'Stance', Pitch: Math.round(pitch * 180 / Math.PI) + '°' })
  })
}
