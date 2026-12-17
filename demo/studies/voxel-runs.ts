import { wall } from '../../examples/voxel-runs.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gem } from './blocks.js'
import { plate } from './scales.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Wall height', 7, 20, 14)
  const openingInput = demo.slider('Gate radius', 0, 10, 4)
  still(demo, [heightInput, openingInput], (ctx, height, opening) => {
    fitDiagram(ctx)
    const { cells, runs } = wall(height, opening)
    for (const [i] of cells) {
      const x = (i % 32 - 16) * 16
      const row = Math.floor(i / 32)
      plate(ctx, x, 139 - row * 16, 15, 15, row % 3 ? gem[2] : gem[6], 2)
    }
    demo.stats({ Cells: cells.length, Runs: runs, 'Cells / run': (cells.length / runs).toFixed(1) })
  })
}
