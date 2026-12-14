import { reliefMap } from '../../examples/terrain-surface-map.js'
import { fitDiagram } from '../core/light-drawing.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { peaks, side } from './drawing.js'

export default function map(demo: DemoContext) {
  const stride = demo.slider('Downsample', 0, 3, 1), sea = demo.slider('Sea level', -5, 24, 3)
  const field = peaks()
  still(demo, [stride, sea], (ctx, exponent, level) => {
    fitDiagram(ctx)
    const { read, map, submerged } = reliefMap(side, field, 2 ** exponent)
    for (let v = 0; v < 88; v++) for (let u = 0; u < 132; u++) {
      const [h, r, g, b] = read(u * 16 / 131, v * 16 / 87)
      const shade = .82 + .18 * Math.sin(h * 1.8)
      ctx.fillStyle = h < level ? 'hsl(213 67% ' + Math.max(19, 44 - (level - h) * 2) + '%)' :
        h - level < .65 ? '#ffeabb' : 'rgb(' + [r, g, b].map(c => Math.round(c * shade)).join(',') + ')'
      ctx.fillRect(u * 4 - 264, v * 4 - 176, 4, 4)
    }
    demo.stats({ Samples: map.side * map.rows, Land: submerged(level) ? 'Submerged' : 'Exposed' })
  })
}
