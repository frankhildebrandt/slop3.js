import { probe } from '../../examples/geometry-intersections.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { freight } from './hangar.js'
import { grid, trace, plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Height', 0, 2.5, 0.75, 0.05)
  const offsetInput = demo.slider('Side offset', -1.5, 1.5, 0.3, 0.05)
  still(demo, [heightInput, offsetInput], (ctx, height, offset) => {
    fitDiagram(ctx)
    const hit = probe(height, offset)
    grid(ctx)
    ctx.globalAlpha = height <= 1 ? 1 : .38
    marker(ctx, [-80, 0], 56, '#5798c0')
    ring(ctx, [-80, 0], 50, '#173251', 6)
    marker(ctx, [-80, 0], 34, '#213e66')
    marker(ctx, [-80, 0], 24, '#193055')
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6
      marker(ctx, [-80 + 41 * Math.cos(a), 41 * Math.sin(a)], 3, '#f6e5ad')
    }
    ctx.globalAlpha = height <= 2 ? 1 : .38
    freight(ctx, [120, 0], 80, 160)
    ctx.globalAlpha = 1
    const y = offset * 80
    stroke(ctx, [[-240, y], [240, y]], 2, '#ffffff40')
    trace(ctx, [[-240, y], [hit * 80 - 240, y]], gem[4], 1)
    const level = 97 - height * 80
    plate(ctx, -277, -124, 26, 235, '#0f1d35')
    for (let k = 0; k <= 10; k++) plate(ctx, -272, 96 - 20 * k, k % 4 === 0 ? 16 : 9, 2, '#7697b4')
    plate(ctx, -280, level - 3, 30, 6, gem[4])
    label(ctx, [-264, 133], 'Y', gem[4])
    label(ctx, [-264, -144], '2.5', '#d2e8ff', 15)
    demo.stats({ Hit: hit === 6 ? 'None' : hit < 4 ? 'Drum' : 'Box', Distance: hit.toFixed(2) })
  })
}
