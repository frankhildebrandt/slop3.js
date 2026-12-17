import { atlas, rail } from './atlas.js'
import { spacing } from '../../examples/navigation-circuits.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { plate } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const xInput = demo.slider('North platform', 0, 11, 7)
  const zInput = demo.slider('West platform', 0, 7, 5)
  still(demo, [xInput, zInput], (ctx, x, z) => {
    fitDiagram(ctx)
    const { gap } = spacing(x, z)
    const state: Point[] = [[-189, -126], [189, -126], [189, 126], [-189, 126], [-189, -126]]
    atlas(ctx)
    rail(ctx, state)
    plate(ctx, -92, -58, 184, 130, '#09192dcc', 14)
    for (let i = 0; i <= 12; i++) marker(ctx, [i * 31.5 - 189, -126], 4, gem[6])
    for (let i = 0; i <= 8; i++) marker(ctx, [-189, i * 31.5 - 126], 4, gem[6])
    plate(ctx, x * 31.5 - 189, -138, 31.5, 24, gem[4])
    plate(ctx, -201, z * 31.5 - 126, 24, 31.5, gem[1])
    label(ctx, [0, -4], gap.toFixed(1), gem[1], 48)
    label(ctx, [0, 43], 'TRACK GAP', gem[6])
    demo.stats({ Length: 40, Gap: gap })
  })
}
