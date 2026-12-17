import { stamp } from '../../examples/voxel-brush.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gatehouse } from './gatehouse.js'

export default function preview(demo: DemoContext) {
  const widthInput = demo.slider('Half width', 3, 13, 9)
  const heightInput = demo.slider('Height', 3, 17, 11)
  still(demo, [widthInput, heightInput], (ctx, width, height) => {
    fitDiagram(ctx)
    const cells = stamp(width, height)
    const painted = [...cells.keys()].filter(i => cells[i])
    gatehouse(ctx, 24, Math.min(height + 1, 16), painted)
    demo.stats({ Painted: painted.length, Bounds: '24 × 16' })
  })
}
