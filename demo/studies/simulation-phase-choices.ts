import { forecast } from '../../examples/simulation-phase-choices.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Schedule seed', 1, 99, 29)
  still(demo, [seedInput], (ctx, seed) => {
    fitDiagram(ctx)
    const cycle = forecast(seed)
    const sky = { mist: gem[5], sun: gem[4], rain: gem[6] }
    cycle.forEach((name, i) => {
      const x = (i % 8 - 3.5) * 64, y = (Math.floor(i / 8) - .5) * 124
      const ink = sky[name]
      plate(ctx, x - 29, y - 53, 58, 106, ink + '25')
      if (name === 'sun') glow(ctx, [x, y - 6], 29, ink)
      else for (let k = -1; k < 2; k++) {
        if (name === 'mist') stroke(ctx, [[x - 15, y - 6 + k * 9], [x + 15, y - 6 + k * 9]], 4, ink)
        else stroke(ctx, [[x + k * 10 + 3, y - 18], [x + k * 10 - 3, y + 3]], 4, ink)
      }
      label(ctx, [x, y + 30], name, ink, 12)
    })
    demo.stats({ Seed: seed, Phases: cycle.length })
  })
}
