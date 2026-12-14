import { thinForest } from '../../examples/terrain-anchors.js'
import type { DemoContext } from '../context.js'
import { marker } from '../core/route-drawing.js'
import { ring } from '../core/light-drawing.js'
import { still } from '../still.js'
import { board } from './drawing.js'
import { plotGrid, plotSites } from './plots.js'

export default function anchors(demo: DemoContext) {
  const spacing = demo.slider('Spacing', 1, 8, 3), slope = demo.slider('Target slope', 0, 100, 32)
  const sites = plotSites()
  still(demo, [spacing, slope], (ctx, span, target) => {
    const chosen = thinForest(sites, span, target)
    const at = board(ctx, 24, 14, (x, z) => 'hsl(211 51% ' + (19 + 6 * Math.cos(x * .42 + z * .32)) + '%)')
    plotGrid(ctx, at, span)
    for (const site of sites) {
      marker(ctx, at(site.x + .5, site.z + .5), 3.6, site.slope > 52 ? '#cd884d' : '#47b5ae')
    }
    for (const site of chosen) {
      const p = at(site.x + .5, site.z + .5)
      ring(ctx, p, 8, '#fafffe', 1.7)
      marker(ctx, p, 5.6, site.slope > 52 ? '#ffd680' : '#58f8d0')
    }
    demo.stats({ Selected: chosen.length, Candidates: sites.length })
  })
}
