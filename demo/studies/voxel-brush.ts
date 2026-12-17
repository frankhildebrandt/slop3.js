import { stamp } from '../../examples/voxel-brush.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const widthInput = demo.slider('Half width', 3, 13, 9)
  const heightInput = demo.slider('Height', 3, 17, 11)
  still(demo, [widthInput, heightInput], (ctx, width, height) => {
    fitDiagram(ctx)
    const cells = stamp(width, height)
    cells.forEach((v, i) => {
      const x = (i % 24 - 12) * 20, y = (7 - Math.floor(i / 24)) * 20
      plate(ctx, x, y, 18.5, 18.5, v ? gem[(Math.floor(i / 24) % 4) + 1] : gem[0] + '54', 2)
    })
    demo.stats({ Painted: cells.reduce((a, b) => a + b, 0), Bounds: '24 × 16' })
  })
}
