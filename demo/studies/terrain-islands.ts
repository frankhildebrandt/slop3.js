import { archipelago } from '../../examples/terrain-islands.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Seed', 1, 243, 87)
  const tideInput = demo.slider('Tide', -14, 22, 4)
  still(demo, [seedInput, tideInput], (ctx, seed, tide) => {
    fitDiagram(ctx)
    const depths = archipelago(seed, tide)
    const inks = ['#143365', '#235485', '#4ab3c1', '#fed896', '#61ce8b', '#338c74', '#296862', '#8ca6c3', '#e7effb']
    let land = 0
    for (const [i, h] of depths.entries()) {
      const k = [-16, -6, 0, 3, 10, 20, 32, 46].filter(edge => h >= edge).length
      if (h >= 0) land++
      ctx.fillStyle = inks[k]
      ctx.fillRect(i % 96 * 4.6 - 221, Math.floor(i / 96) * 4.6 - 165, 4.8, 4.8)
    }
    demo.stats({ Land: Math.round(100 * land / depths.length) + '%', Tide: tide })
  })
}
