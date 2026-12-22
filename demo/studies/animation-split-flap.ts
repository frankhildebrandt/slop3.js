import { departureBoard, stations } from '../../examples/animation-split-flap.js'
import type { DemoContext } from '../context.js'
import { label } from './blocks.js'
import { wash, type Pen } from './paint.js'
import { plate } from './scales.js'
import { timeline } from './timeline.js'

function panel(ctx: Pen, above: boolean, text: string, height = 1) {
  if (height < .001) return
  ctx.save()
  ctx.scale(1, height)
  const y = above ? -59 : 1
  plate(ctx, -35, y, 70, 58, wash(ctx, y, y + 58, '#314c66', '#142638'))
  ctx.clip()
  ctx.fillStyle = '#fff5db'
  ctx.font = 'bold 85px ui-monospace, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 3)
  ctx.restore()
}

export default function preview(demo: DemoContext) {
  const stagger = demo.slider('Delay (s)', 0, .24, .09, .01)
  timeline(demo, stations.length * 2, .53, (ctx, time) => {
    const row = departureBoard(time, stagger())
    plate(ctx, -272, -129, 544, 258, wash(ctx, -129, 129, '#537491', '#264363', '#17304a'), 20)
    plate(ctx, -243, -74, 486, 148, '#081729', 12)
    label(ctx, [-146, -100], 'DEPARTURES', '#e5f2ff', 19)
    label(ctx, [156, -100], 'PLATFORM  3', '#ffcf7e', 17)
    row.forEach(({ upper, lower, leaf }, i) => {
      ctx.save()
      ctx.translate((i - 2.5) * 78, 0)
      panel(ctx, true, stations[upper][i])
      panel(ctx, false, stations[lower][i])
      if (leaf) {
        ctx.shadowColor = '#040b17cc'
        ctx.shadowBlur = leaf.depth * 8
        ctx.shadowOffsetY = leaf.depth * 8
        panel(ctx, leaf.half === 'upper', stations[leaf.index][i], leaf.height)
      }
      ctx.restore()
    })
    for (let i = 0; i < stations.length; i++) {
      const current = i === row[0].upper
      plate(ctx, (i - 1.5) * 30 - 10, 98, 20, 6, current ? '#ffcf7e' : '#507693', 3)
    }
    demo.stats({ Destination: stations[row[0].upper], Moving: String(row.filter(card => card.leaf).length) })
  })
}
