import { river } from '../../examples/terrain-river.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'

export default function preview(demo: DemoContext) {
  const mouthInput = demo.slider('Mouth width', 1, 10, 5, 0.25)
  const heightInput = demo.slider('Source', 1, 12, 7)
  still(demo, [mouthInput, heightInput], (ctx, mouth, height) => {
    fitDiagram(ctx)
    const bed = river(mouth, height)
    bed.forEach((v, i) => {
      ctx.fillStyle = v > 13 ? '#254869' : v > 10 ? '#e2ad6e' : v > 7 ? '#5ecebd' : v > 3 ? '#58a7f2' : '#415bd6'
      ctx.fillRect((i % 64 - 32) * 8, (Math.floor(i / 64) - 16) * 8, 7.8, 7.8)
    })
    demo.stats({ Lowest: Math.min(...bed).toFixed(2), Channel: bed.filter(y => y < 14).length })
  })
}
