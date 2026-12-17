import { river } from '../../examples/terrain-river.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { survey } from '../terrain/survey.js'
import { fitDiagram } from '../core/light-drawing.js'

export default function preview(demo: DemoContext) {
  const mouthInput = demo.slider('Mouth width', 2, 10, 5, 0.25)
  const heightInput = demo.slider('Source', 1, 12, 7)
  still(demo, [mouthInput, heightInput], (ctx, mouth, height) => {
    fitDiagram(ctx)
    const bed = river(mouth, height)
    survey(ctx, bed, 64, 8, 41)
    demo.stats({ Lowest: Math.min(...bed).toFixed(2), Channel: bed.filter(y => y < 14).length })
  })
}
