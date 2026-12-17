import { probe } from '../../examples/geometry-intersections.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { grid, plate, trace } from './scales.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Height', 0, 2.5, 0.75, 0.05)
  const offsetInput = demo.slider('Side offset', -1.5, 1.5, 0.3, 0.05)
  still(demo, [heightInput, offsetInput], (ctx, height, offset) => {
    fitDiagram(ctx)
    const hit = probe(height, offset)
    grid(ctx)
    marker(ctx, [-80, 0], 56, gem[2] + (height <= 1 ? 'dd' : '55'))
    plate(ctx, 80, -80, 80, 160, gem[5] + (height <= 2 ? 'dd' : '55'))
    const y = offset * 80
    stroke(ctx, [[-240, y], [240, y]], 2, '#ffffff40')
    trace(ctx, [[-240, y], [hit * 80 - 240, y]], gem[4], 1)
    demo.stats({ Hit: hit === 6 ? 'None' : hit < 4 ? 'Drum' : 'Box', Distance: hit.toFixed(2) })
  })
}
