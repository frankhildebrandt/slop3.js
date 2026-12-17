import { sequence } from '../../examples/simulation-selection.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const variantsInput = demo.slider('Choices', 2, 9, 6)
  const rollInput = demo.slider('Roll', 0, 0.99, 0.32, 0.01)
  still(demo, [variantsInput, rollInput], (ctx, variants, roll) => {
    fitDiagram(ctx)
    const ids = sequence(variants, roll)
    const step = 250 / (variants - 1)
    const path: Point[] = ids.map((id, i) => [(i - 7.5) * 32, 125 - id * step])
    grid(ctx, 15, variants - 1)
    trace(ctx, path, gem[1])
    path.forEach((p, i) => marker(ctx, p, 9, gem[1 + ids[i] % 6]))
    demo.stats({ Variants: variants, Repeats: ids.filter((id, i) => id === ids[i - 1]).length })
  })
}
