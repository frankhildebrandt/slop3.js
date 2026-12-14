import { spill } from '../../examples/lighting-visibility.js'
import { beam } from '../../examples/voxel-ray.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { maze, open, point } from '../voxel/maze.js'
import { fitDiagram, glow, ring } from './light-drawing.js'
import { marker, stroke } from './route-drawing.js'

export default function visibilityDemo(demo: DemoContext) {
  const reach = demo.slider('Lamp steps', 1, 9, 4), probes = demo.slider('Tests', 1, 55, 24)
  still(demo, [reach, probes], (ctx, steps, budget) => {
    fitDiagram(ctx)
    const visible = (x: number, z: number) => {
      const dx = x - 2.5, dz = z - 6.5
      return !beam(2.5, 6.5, Math.atan2(dz, dx), Math.hypot(dx, dz), (i, k) => !open(i, k)).hit
    }
    maze(ctx, (x, z) => visible(x + .5, z + .5) ? '#185369' : '#0c1c37')
    const { nearby, tested } = spill(open, visible, budget)
    const found = nearby(10, 2, steps)
    const eye = point(2.5, 6.5), lamp = point(10.5, 2.5)
    const [x, y] = lamp, radius = steps * 29
    stroke(ctx, [[x, y - radius], [x + radius, y], [x, y + radius], [x - radius, y], [x, y - radius]], 2, '#ffb4439c')
    for (const cell of tested) marker(ctx, point(...cell), 5, '#ff9666')
    if (found) {
      const last = point(...tested.at(-1)!)
      stroke(ctx, [eye, last], 3, '#76fff2')
      ring(ctx, last, 10, '#86ffdf')
    }
    glow(ctx, lamp, 57, '#ffab30')
    glow(ctx, eye, 40, '#16dff4')
    for (let i = 0; i < budget; i++) marker(ctx, [(i - (budget - 1) / 2) * 9, 181], 3, i < tested.length ? '#ffb36b' : '#6482a3')
    demo.stats({ Probe: tested.length + ' / ' + budget, Spill: found ? 'Visible' : 'Unconfirmed' })
  })
}
