import { treeStride } from 'slop3.js/terrain/grove'
import { cluster } from '../../examples/terrain-grove.js'
import type { DemoContext } from '../context.js'
import { marker } from '../core/route-drawing.js'
import { still } from '../still.js'
import { board, polygon } from './drawing.js'
import { plotGrid, plotSites } from './plots.js'

export default function grove(demo: DemoContext) {
  const region = demo.slider('Region size', 2, 12, 6), count = demo.slider('Trees', 8, 184, 99)
  const sites = plotSites()
  still(demo, [region, count], (ctx, span, n) => {
    const batches = cluster(sites.slice(0, n), span)
    const at = board(ctx, 24, 14, (x, z) => (Math.floor(x / span) + Math.floor(z / span)) % 2 ? '#152a49' : '#203c61')
    plotGrid(ctx, at, span)
    for (const { instances, first } of batches) {
      for (let j = 0; j < instances.length; j += treeStride) {
        const [x, y] = at(instances[j] + .5, instances[j + 2] + .5)
        const r = 3.5 + instances[j + 3]
        if (first.species === 'fir') polygon(ctx, [[x, y - r], [x + r, y + r], [x - r, y + r]], '#3ce5ce')
        else marker(ctx, [x, y], r, '#ffd283')
      }
    }
    demo.stats({ Draws: batches.length, Instances: n })
  })
}
