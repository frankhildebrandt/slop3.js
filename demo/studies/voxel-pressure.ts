import { pools } from '../../examples/voxel-pressure.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { bars } from './scales.js'

export default function preview(demo: DemoContext) {
  const leftInput = demo.slider('Pool A', 1, 64, 58)
  const rightInput = demo.slider('Pool B', 1, 64, 14)
  still(demo, [leftInput, rightInput], (ctx, left, right) => {
    fitDiagram(ctx)
    const result = pools(left, right)
    bars(ctx, [left, right, ...result], 64, [gem[5], gem[3], gem[6], gem[1]])
    label(ctx, [-120, 144], 'INITIAL')
    label(ctx, [120, 144], 'EQUALIZED')
    demo.stats({ Left: result[0], Right: result[1], Total: result[0] + result[1] })
  })
}
