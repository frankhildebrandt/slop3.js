import { causeway } from '../../examples/terrain-path-table.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { alpine } from './alpine.js'
import { wash } from './paint.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const lengthInput = demo.slider('Path length', 4, 52, 38)
  const hillInput = demo.slider('Hill', 1, 12, 9)
  still(demo, [lengthInput, hillInput], (ctx, length, hill) => {
    fitDiagram(ctx)
    alpine(ctx)
    const heights = causeway(length, hill)
    const step = 485 / heights.length
    const wall = wash(ctx, -118, 148, '#868cb1', '#355076', '#112241')
    heights.forEach((y, i) => {
      const x = step * (i - length / 2)
      const top = -y * 10
      plate(ctx, x, top, step - 1, 156 - top, wall, 1)
      plate(ctx, x + 1, top, 2, 156 - top, '#acc7e548')
      for (let j = top + 20; j < 153; j += 17) plate(ctx, x, j, step - 1, 2, '#0f203550')
      plate(ctx, x, top, step - 1, 10, y < 0 ? '#3d8bdb' : '#29c7b2', 2)
      plate(ctx, x, top, step - 1, 3, '#dfffff', 1)
    })
    demo.stats({ Cells: heights.length, Crest: Math.max(...heights) })
  })
}
