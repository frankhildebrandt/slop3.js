import { stroke } from '../core/route-drawing.js'
import { ridgeline } from '../../examples/terrain-noise.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { dawn, hillside } from './alpine.js'
import { wash } from './paint.js'
import { samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const seedInput = demo.slider('Seed', 1, 255, 36)
  const scaleInput = demo.slider('Cell size', 2, 27, 9, 0.5)
  still(demo, [seedInput, scaleInput], (ctx, seed, scale) => {
    fitDiagram(ctx)
    dawn(ctx, true)
    const shades = [['#af7191', '#42386b'], ['#526ca0', '#162957'], ['#2a8b89', '#081a30']]
    for (let i = 0; i < 3; i++) {
      const values = ridgeline(String(seed + i), scale)
      const peaks = samples(values, 21 + i * 64, 155, 548)
      hillside(ctx, peaks, wash(ctx, -108 + 64 * i, 80 + i * 82, ...shades[i]))
      const color = [gem[4], gem[6], gem[1]][i]
      stroke(ctx, peaks, 2.5, color)
      glow(ctx, peaks[values.indexOf(Math.max(...values))], 29, color)
    }
    demo.stats({ Seed: seed, Scale: scale })
  })
}
