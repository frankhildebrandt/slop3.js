import { atlas } from './atlas.js'
import { network } from '../../examples/navigation-lines.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, ring } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const branchInput = demo.slider('Branch station', 0, 4, 2)
  still(demo, [branchInput], (ctx, branch) => {
    fitDiagram(ctx)
    atlas(ctx)
    const routes = network(branch)
    const stops: Point[] = [[-250, 0], [-184, 0], [-118, 0], [-52, 0], [14, 0],
      [-161, -127], [-91, 126], [96, 90], [146, -90], [240, 32]]
    for (const route of routes) stroke(ctx, route.map(n => stops[n]), 15, '#060c20d7')
    routes.forEach((route, i) => stroke(ctx, route.map(n => stops[n]), 9, gem[i + 1]))
    stops.forEach((point, i) => {
      marker(ctx, point, 15, '#0f1d41')
      ring(ctx, point, 15, i === branch ? gem[4] : '#ddeaee', i === branch ? 5 : 2)
      label(ctx, point, String(i), '#eff5ff', 18)
    })
    demo.stats({ Lines: routes.length, Junction: branch })
  })
}
