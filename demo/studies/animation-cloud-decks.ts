import { weatherFront } from '../../examples/animation-cloud-decks.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const storm = demo.slider('Storm front', 0, 1, 0.5, 0.01)
  const cover = demo.slider('Coverage', 0.1, 1, 0.86, 0.01)
  still(demo, [storm, cover], (ctx, storm, cover) => {
    fitDiagram(ctx)
    const decks = weatherFront(cover, storm)
    glow(ctx, [149, -52], 102, '#ffc179')
    for (const [i, deck] of decks.entries()) {
      const top = 146 - (deck.base + deck.thickness) * .26, base = 146 - deck.base * .26
      const ink = i ? gem[6] : gem[5]
      for (let j = 0; j < 52 * deck.cover; j++) {
        const x = (j * 143 % 403) - 200, y = top + (base - top) * (.5 + .19 * Math.sin(j))
        marker(ctx, [x, y], (base - top) * (.32 + .12 * Math.cos(j)), ink + 'cb')
      }
      stroke(ctx, [[-233, base], [210, base]], 1, ink)
      label(ctx, [0, base + 17], Math.round(deck.base) + ' m', ink)
    }
    demo.stats({ Layers: decks.length, Thickness: Math.round(decks[0].thickness) + ' m' })
  })
}
