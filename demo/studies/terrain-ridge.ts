import { ridge } from '../../examples/terrain-ridge.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { polygon } from '../terrain/drawing.js'
import { atlas } from './atlas.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const widthInput = demo.slider('Land width', 180, 390, 296, 10)
  const clearingInput = demo.slider('Keep clear', 4, 95, 52)
  still(demo, [widthInput, clearingInput], (ctx, width, clearing) => {
    fitDiagram(ctx)
    const chain = ridge(width, clearing)
    atlas(ctx, 1.28)
    plate(ctx, -width * .615, -147.6, width * 1.23, 295.2, '#6ddabe20')
    ctx.strokeStyle = '#75fff498'
    ctx.lineWidth = 1.4
    ctx.strokeRect(-width * .615, -147.6, width * 1.23, 295.2)
    marker(ctx, [0, 0], clearing * 1.23, '#061425b8')
    ring(ctx, [0, 0], clearing * 1.23, gem[1], 2)
    const spine: Point[] = chain.map(([x, y]) => [x * 1.23, y * 1.23])
    trace(ctx, spine, gem[4])
    spine.forEach(([x, y]) => polygon(ctx, [[x - 11, y + 6], [x, y - 11], [x + 11, y + 6]], '#fff4df'))
    demo.stats({ Nodes: spine.length, Reserve: clearing })
  })
}
