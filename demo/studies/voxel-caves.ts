import { tunnel } from '../../examples/voxel-caves.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'

export default function preview(demo: DemoContext) {
  const bendInput = demo.slider('Bend', 0, 19, 11, 0.5)
  const widthInput = demo.slider('Radius', 1, 9, 3.5, 0.5)
  still(demo, [bendInput, widthInput], (ctx, bend, width) => {
    fitDiagram(ctx)
    const mask = tunnel(bend, width)
    mask.forEach((inside, i) => {
      const edge = mask[i - 64] || mask[i + 64] || mask[i - 1] || mask[i + 1]
      ctx.fillStyle = inside ? '#101635' : edge ? gem[6] : ['#366091', '#395482', '#344673'][Math.floor(i / 192) % 3]
      ctx.fillRect((i % 64 - 32) * 8, (Math.floor(i / 64) - 16) * 8, 7.8, 7.8)
    })
    demo.stats({ Carved: mask.reduce((a, b) => a + b, 0), Cells: mask.length })
  })
}
