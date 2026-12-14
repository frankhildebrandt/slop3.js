import { gust } from '../../examples/camera-shake.js'
import type { DemoContext } from '../context.js'
import { amber, board, cream, ice, link, rivet } from './instruments.js'

export default function shake({ canvas, slider, frame, stats }: DemoContext) {
  const distance = slider('Distance', 0, 18, 4)
  const strength = slider('Impulse', 0, 100, 88)
  let time = .24
  frame(dt => {
    time = (time + dt) % 1.8
    const ctx = board(canvas)
    const kick = () => gust(distance(), strength() * .01)
    const sample = kick()
    for (let i = 0; i < 3; i++) link(ctx, -250, (i - 1) * 120, 250, (i - 1) * 120, '#96d8fd63')
    const colors = [ice, amber, cream]
    const x = time * 500 / 1.8 - 250
    link(ctx, x, -180, x, 180, '#fff6db73')
    let previous = sample(0)
    for (let j = 1; j <= 250; j++) {
      const current = sample(1.8 / 250)
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * 120, u = j * 2 - 250
        link(ctx, u - 2, y - previous[i] * 350, u, y - current[i] * 350, colors[i], 3)
      }
      previous = current
    }
    const offset = kick()(time)
    offset.forEach((v, i) => rivet(ctx, x, (i - 1) * 120 - v * 350, 8, colors[i]))
    stats({ Offset: Math.round(Math.hypot(...offset) * 1000) + ' mm', 'After kick': time.toFixed(2) + ' s' })
  })
}
