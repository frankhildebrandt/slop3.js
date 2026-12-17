import { cascade } from '../../examples/voxel-liquid.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const stepsInput = demo.slider('Steps', 0, 20, 3)
  const volumeInput = demo.slider('Volume', 4, 64, 55)
  still(demo, [stepsInput, volumeInput], (ctx, steps, volume) => {
    fitDiagram(ctx)
    const cells = cascade(steps, volume)
    cells.forEach((v, i) => {
      const x = (i % 7 - 3.5) * 58, y = 87 - Math.floor(i / 7) * 58
      plate(ctx, x, y, 56, 56, gem[0] + '66')
      if (!v) return
      const height = 56 * v / 64
      plate(ctx, x, y + 56 - height, 56, height, gem[2])
      plate(ctx, x, y + 56 - height, 56, Math.min(7, height), gem[6])
    })
    demo.stats({ Wet: cells.filter(Boolean).length, Total: cells.reduce((sum, v) => sum + v, 0) })
  })
}
