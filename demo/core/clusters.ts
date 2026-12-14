import { beacons } from '../../examples/lighting-clusters.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow, ring } from './light-drawing.js'
import { marker, stroke } from './route-drawing.js'

export default function clusterDemo(demo: DemoContext) {
  const budget = demo.slider('Limit', 1, 96, 24), density = demo.slider('Lamps', 40, 480, 285)
  still(demo, [budget, density], (ctx, limit, count) => {
    fitDiagram(ctx)
    const lamps = Array.from({ length: count }, (_, i) => {
      const x = (i * 31.27) % 120, z = (i * 37.41) % 48
      const y = (15 + 9 * Math.sin(x * .085 + z * .05)) * (.9 + .15 * Math.cos(z * .24))
      return { cell: [x, y, z] as const, point: [4.6 * x - 276, 50 + 3.8 * z - 8 * y] as const }
    }).sort((a, b) => a.cell[2] - b.cell[2])
    const groups = beacons(lamps, limit)
    for (const { point: [x, y] } of lamps) {
      stroke(ctx, [[x, y], [x, y + 28]], 2, '#3266a255')
      marker(ctx, [x, y], 2.7, '#56c7db')
    }
    for (const { source, radius } of groups) {
      glow(ctx, source.point, radius * 8, '#ff8e38')
      ring(ctx, source.point, radius * 2.7, '#ffc878')
    }
    demo.stats({ Groups: groups.length, Lamps: count, Largest: Math.max(...groups.map(g => g.count)) })
  })
}
