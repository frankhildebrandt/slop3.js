import { coast } from '../../examples/three-coverage.js'
import type { DemoContext } from '../context.js'
import { fitDiagram } from '../core/light-drawing.js'
import { still } from '../still.js'

export default function coverage(demo: DemoContext) {
  const radius = demo.slider('Radius', 2, 12, 7), band = demo.slider('Edge band', 1, 7, 3)
  const w = 21, h = 29
  still(demo, [radius, band], (ctx, r, width) => {
    fitDiagram(ctx)
    const layers = coast(w, h, r, width)
    const slots = [layers.mask, layers.edge, layers.subset]
    slots.forEach(({ value }, slot) => {
      const pixels = value!.image.data!
      const x = (slot - 1) * 188
      for (let i = 0; i < pixels.length; i++) {
        const code = Number(pixels[i]) / 255
        ctx.fillStyle = 'hsl(' + (209 - 43 * code) + ' 74% ' + (21 + 44 * code) + '%)'
        ctx.fillRect(x + (i % w - w / 2) * 8, (Math.floor(i / w) - h / 2) * 9 - 10, 7, 8)
      }
      ctx.textAlign = 'center'
      ctx.fillStyle = '#bbe8ff'
      ctx.font = '600 17px system-ui'
      ctx.fillText(['Exact', 'Edge', 'Water'][slot], x, 153)
    })
    demo.stats({ Format: 'R8', 'Band width': width })
    layers.dispose()
  })
}
