import { cascade } from '../../examples/voxel-liquid.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { hangar, platform } from './hangar.js'
import { haze, wash, oval } from './paint.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const stepsInput = demo.slider('Steps', 0, 20, 3)
  const volumeInput = demo.slider('Volume', 4, 64, 55)
  still(demo, [stepsInput, volumeInput], (ctx, steps, volume) => {
    fitDiagram(ctx)
    const cells = cascade(steps, volume)
    hangar(ctx)
    platform(ctx, -228, 145, 456)
    plate(ctx, -218, -159, 434, 303, '#506a88', 12)
    plate(ctx, -213, -154, 424, 298, '#06132b', 10)
    cells.forEach((v, i) => {
      const x = (i % 7 - 3.5) * 58, y = 87 - Math.floor(i / 7) * 58
      plate(ctx, x, y, 56, 56, wash(ctx, y, y + 56, '#243e5d', '#12243c'), 4)
      plate(ctx, x + 3, y + 2, 50, 2, '#769cbe62', 1)
      if (!v) return
      const height = 56 * v / 64
      const top = y + 56 - height
      haze(ctx, [x + 28, top], 69, '#35c4f977')
      plate(ctx, x, top, 56, height, wash(ctx, top, y + 56, '#4ef9fb', '#148de5', '#193da3'), 3)
      plate(ctx, x, top, 56, Math.min(3, height), '#ceffff', 2)
      for (let k = 0; k < Math.floor(height / 4); k++) {
        const center = x + 29 + Math.sin(72 * k + v) * 23
        oval(ctx, [center, top + 3 + k * 3.75], 1 + k % 2, 1 + k % 2, '#adffff98')
      }
    })
    demo.stats({ Wet: cells.filter(Boolean).length, Total: cells.reduce((sum, v) => sum + v, 0) })
  })
}
