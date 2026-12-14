import { eyelid } from '../../examples/animation-blink.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, disc, ice, ink, link, rivet } from './instruments.js'

export default function blink({ canvas, slider, frame, stats }: DemoContext) {
  const offset = slider('Time offset', 0, 3.2, .414, .001)
  const gaze = slider('Gaze', -1, 1, .19, .01)
  let time = 0
  frame(dt => {
    time += dt
    const clock = (time + offset()) % 3.2
    const open = eyelid(clock)
    const ctx = board(canvas)
    for (const x of [-110, 110]) {
      ctx.save()
      ctx.translate(x, -39)
      for (const [r, color] of [[105, ink], [98, amber], [90, '#cc671b'], [80, ink]] as const) {
        disc(ctx, 0, 0, r, color)
      }
      ctx.beginPath()
      ctx.roundRect(-69, -61 * open - 3, 138, 122 * open + 6, 64)
      ctx.clip()
      ctx.fillStyle = cream
      ctx.fillRect(-70, -75, 140, 150)
      const u = gaze() * 24
      disc(ctx, u, 0, 48, ice)
      disc(ctx, u, 0, 34, ink)
      disc(ctx, u - 17, -20, 12, '#ffffff')
      disc(ctx, u + 16, 10, 5, cream)
      ctx.restore()
    }
    for (let i = 0; i < 200; i++) {
      link(ctx, -230 + 2.3 * i, 151 - 55 * eyelid(i * .016),
        -230 + 2.3 * (i + 1), 151 - 55 * eyelid((i + 1) * .016), ice, 2.6)
    }
    rivet(ctx, -230 + 460 * clock / 3.2, 151 - open * 55, 10)
    stats({ Time: clock.toFixed(2) + ' s', 'Eyes open': Math.round(100 * open) + '%' })
  })
}
