import { shower } from '../../examples/simulation-precipitation.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { bars } from './scales.js'

export default function preview(demo: DemoContext) {
  const progressInput = demo.slider('Shower', 0, 1, 0.6, 0.01)
  still(demo, [progressInput], (ctx, progress) => {
    fitDiagram(ctx)
    const result = shower(progress)
    bars(ctx, [result.snowCover, result.wetness, result.bow], 1, ['#bef5ff', gem[2], gem[5]])
    for (const [i, name] of ['SNOW', 'WETNESS', 'RAINBOW'].entries()) label(ctx, [(i - 1) * 160, 148], name)
    demo.stats({ Elapsed: Math.round(progress * 120) + ' s', Wetness: result.wetness.toFixed(2) })
  })
}
