import { cable } from '../../examples/geometry-cable.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem } from './blocks.js'
import { plate, trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const ratioInput = demo.slider('Sag', 0, 0.28, 0.13, 0.01)
  const progressInput = demo.slider('Cabin', 0, 1, 0.6, 0.01)
  still(demo, [ratioInput, progressInput], (ctx, ratio, progress) => {
    fitDiagram(ctx)
    const { car, rope } = cable(progress, ratio)
    const at = ([x, y]: readonly number[]): Point => [(x - 50) * 4.7, 85 - y * 5.35]
    for (const p of [[0, 10], [32, 24], [100, 40]]) {
      const [x, y] = at(p)
      stroke(ctx, [[x, 134], [x, y]], 9, gem[0])
      marker(ctx, [x, y], 10, gem[2])
    }
    trace(ctx, rope.map(at), gem[6])
    const [x, y] = at(car)
    stroke(ctx, [[x, y], [x, y + 23]], 4, gem[4])
    plate(ctx, x - 27, y + 20, 54, 43, gem[4], 10)
    plate(ctx, x - 20, y + 26, 40, 20, gem[0])
    demo.stats({ Height: car[1].toFixed(1), Position: car[0].toFixed(1) })
  })
}
