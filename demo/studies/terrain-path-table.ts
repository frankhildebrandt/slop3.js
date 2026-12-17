import { causeway } from '../../examples/terrain-path-table.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const lengthInput = demo.slider('Path length', 4, 52, 38)
  const hillInput = demo.slider('Hill', 1, 12, 9)
  still(demo, [lengthInput, hillInput], (ctx, length, hill) => {
    fitDiagram(ctx)
    const heights = causeway(length, hill)
    const step = 485 / heights.length
    heights.forEach((y, i) => {
      const x = step * (i - length / 2)
      plate(ctx, x, -y * 10, step - 1, 142 + y * 10, gem[0] + 'b3', 1)
      plate(ctx, x, -y * 10, step - 1, 9, y < 0 ? gem[2] : gem[1], 2)
    })
    demo.stats({ Cells: heights.length, Crest: Math.max(...heights) })
  })
}
