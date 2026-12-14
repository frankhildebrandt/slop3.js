import { distanceBand } from '../../examples/terrain-detail.js'
import { glow, ring } from '../core/light-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from './drawing.js'

export default function detail(demo: DemoContext) {
  const eye = demo.slider('Eye X', -9, 9, -1.4, .1), radius = demo.slider('Radius', .5, 6.8, 4.5, .1)
  still(demo, [eye, radius], (ctx, x, r) => {
    const band = distanceBand(x, 0, r)
    let detail = 0, rim = 0
    const at = board(ctx, 22, 14, (col, row) => {
      const cell = band(col - 11, row - 7)
      if (cell === 'near') detail++
      if (cell === 'rim') rim++
      return { far: '#1e3d62', near: '#12abab', rim: '#ef9f51' }[cell]
    })
    const center = at(x + 11, 7)
    ring(ctx, center, at(r + 11, 7)[0], '#fff1b6', 3)
    glow(ctx, center, 26, '#d5f9ff')
    demo.stats({ Inside: detail, Tangent: rim })
  })
}
