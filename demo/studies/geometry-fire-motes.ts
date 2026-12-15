import { hearth } from '../../examples/geometry-fire-motes.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { marker, stroke } from '../core/route-drawing.js'

export default function preview(demo: DemoContext) {
  const logs = demo.slider('Fire groups', 1, 8, 4)
  const phase = demo.slider('Clock', 0, 1, 0.32, 0.01)
  still(demo, [logs, phase], (ctx, logs, phase) => {
    fitDiagram(ctx)
    const fire = hearth(logs)
    for (let i = 0; i < logs; i++) {
      const x = 53 * (i - (logs - 1) / 2)
      stroke(ctx, [[x - 23, 114], [x + 19, 97]], 12, '#954b38')
      stroke(ctx, [[x + 23, 114], [x - 19, 97]], 12, '#ec995c')
    }
    for (let i = 0; i < fire.count; i++) {
      const [seed, heading, kind] = fire.shapes.subarray(i * 4, i * 4 + 3)
      const life = (seed + phase) % 1
      const x = 53 * (fire.positions[i * 3] - logs / 2) + Math.cos(heading) * 28 * (1 - life) + Math.sin(7 * life) * 12
      const y = 122 - fire.positions[i * 3 + 1] * 80 - life * (kind === 1 ? 185 : 143)
      if (kind === 1) marker(ctx, [x, y], 8 + 20 * life, '#aebddd42')
      else glow(ctx, [x, y], kind === 2 ? 9 : 14 + (1 - life) * 39, life > .6 ? '#ff5428' : '#ffae36')
    }
    demo.stats({ Motes: fire.count, Groups: logs })
  })
}
