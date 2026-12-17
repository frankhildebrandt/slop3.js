import { grade } from '../../examples/navigation-grades.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem, label } from './blocks.js'
import { alpine, hillside, trail } from './alpine.js'
import { plate, samples } from './scales.js'

export default function preview(demo: DemoContext) {
  const peakInput = demo.slider('Summit', 4, 28, 21)
  const runInput = demo.slider('Grade run', 2, 15, 7)
  still(demo, [peakInput, runInput], (ctx, peak, run) => {
    fitDiagram(ctx)
    const { terrain, floor, route } = grade(peak, run)
    alpine(ctx, true)
    const land = samples(terrain, 116, 7)
    hillside(ctx, land, '#192843bb')
    trail(ctx, land, gem[2])
    trail(ctx, samples(floor, 116, 7), gem[5])
    trail(ctx, samples(route, 116, 7), gem[1])
    plate(ctx, -231, -168, 462, 34, '#101e3cda', 9)
    label(ctx, [-166, -150], 'LAND', gem[2], 18)
    label(ctx, [0, -150], 'FLOOR', gem[5], 18)
    label(ctx, [166, -150], 'TRACK', gem[1], 18)
    demo.stats({ Summit: peak, 'Track peak': Math.max(...route).toFixed(2) })
  })
}
