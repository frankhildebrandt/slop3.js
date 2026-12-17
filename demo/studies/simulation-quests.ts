import { expedition } from '../../examples/simulation-quests.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { stroke, marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'
import { trace } from './scales.js'
import type { Point } from '../drawing.js'

export default function preview(demo: DemoContext) {
  const progressInput = demo.slider('Completed steps', 0, 6, 3)
  still(demo, [progressInput], (ctx, progress) => {
    fitDiagram(ctx)
    const log = expedition(progress)
    const count = log.status === 'done' ? 6 : log.tally?.[0] ?? 0
    const path: Point[] = Array.from({ length: 7 }, (_, i) => [(i - 3) * 78, Math.cos(i * 1.5) * 73])
    stroke(ctx, path, 12, gem[0])
    trace(ctx, path.slice(0, count + 1), gem[1])
    path.forEach((p, i) => {
      marker(ctx, p, 22, i <= count ? gem[2] : gem[0])
      label(ctx, p, i === 6 ? '★' : String(i))
    })
    label(ctx, [0, 138], log.status === 'done' ? 'EXPEDITION COMPLETE' : 'RIVER CROSSING', gem[4])
    demo.stats({ Status: log.status, Marks: log.marks.length })
  })
}
