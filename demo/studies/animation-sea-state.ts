import { waveTrain } from '../../examples/animation-sea-state.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { stroke } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const wind = demo.slider('Wind', 0, 1, 0.72, 0.01)
  const rain = demo.slider('Rain', 0, 1, 0.4, 0.01)
  still(demo, [wind, rain], (ctx, wind, rain) => {
    fitDiagram(ctx)
    const sea = waveTrain(wind, rain)
    glow(ctx, [110, -63], 94, '#ffad67')
    for (let row = 0; row < 7; row++) {
      const wave: Point[] = []
      for (let i = 0; i <= 120; i++) {
        const a = i * .16 + row * 1.2 + sea.phase[0]
        const b = i * .54 + sea.phase[1]
        wave.push([i * 4 - 240, row * 24 - 40 + sea.swell * (Math.sin(a) * 22 + Math.cos(b) * 5 * sea.chop)])
      }
      polygon(ctx, [...wave, [240, 151], [-240, 151]], row % 2 ? '#174b77' : '#153b6b')
      stroke(ctx, wave, 1 + 3 * sea.foam, sea.foam > .5 ? '#e8ffff' : gem[6])
    }
    demo.stats({ Swell: sea.swell.toFixed(2), Foam: Math.round(sea.foam * 100) + '%' })
  })
}
