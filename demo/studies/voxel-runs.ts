import { wall } from '../../examples/voxel-runs.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { gatehouse } from './gatehouse.js'

export default function preview(demo: DemoContext) {
  const heightInput = demo.slider('Wall height', 7, 20, 14)
  const openingInput = demo.slider('Gate radius', 0, 10, 4)
  still(demo, [heightInput, openingInput], (ctx, height, opening) => {
    fitDiagram(ctx)
    const { cells, runs } = wall(height, opening)
    gatehouse(ctx, 32, height, cells.map(([i]) => i))
    demo.stats({ Cells: cells.length, Runs: runs, 'Cells / run': (cells.length / runs).toFixed(1) })
  })
}
