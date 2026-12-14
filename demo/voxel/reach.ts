import { flood } from '../../examples/voxel-reach.js'
import type { DemoContext } from '../context.js'
import { fitDiagram, glow, ring } from '../core/light-drawing.js'
import { still } from '../still.js'
import { maze, open, point } from './maze.js'

export default function reachDemo(demo: DemoContext) {
  const lamp = demo.slider('Lamp X', 1, 11, 9), range = demo.slider('Steps', 1, 23, 8)
  still(demo, [lamp, range], (ctx, x, steps) => {
    fitDiagram(ctx)
    const lit = flood(x, 5, steps, open)
    let count = 0
    maze(ctx, (i, k) => {
      if (!lit(i, k)) return '#0c1c37'
      count++
      const t = 1 - Math.hypot(x - i, 5 - k) / (steps + 1)
      return 'hsl(' + (17 + t * 28) + ' 90% ' + (20 + t * 50) + '%)'
    })
    const at = point(x + .5, 5.5)
    glow(ctx, at, 62, '#fc982c')
    ring(ctx, at, 15, '#fff3b8')
    demo.stats({ Steps: steps, 'Lit cells': count })
  })
}
