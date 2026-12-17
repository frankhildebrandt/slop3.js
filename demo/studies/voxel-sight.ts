import { visible } from '../../examples/voxel-sight.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram, glow } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { freight, hangar } from './hangar.js'
import { grid, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Target Y', 0.5, 6.5, 5, 0.25)
  const apertureInput = demo.slider('Window Y', 0, 6, 3)
  still(demo, [heightInput, apertureInput], (ctx, height, aperture) => {
    fitDiagram(ctx)
    const seen = visible(height, aperture)
    hangar(ctx)
    grid(ctx, 11, 7)
    for (let y = 0; y < 7; y++) if (y !== aperture) freight(ctx, [0, 138 - (y + .5) * 39.4], 44, 39.4)
    const eye: Point = [-220, 79], target: Point = [220, 138 - height * 39.4]
    trace(ctx, [eye, target], seen ? gem[1] : gem[3], 1)
    glow(ctx, eye, 31, gem[4])
    demo.stats({ Sight: seen ? 'Clear' : 'Blocked', Window: aperture })
  })
}
