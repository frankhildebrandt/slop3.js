import { chamber } from '../../examples/voxel-occlusion.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { fitDiagram } from '../core/light-drawing.js'
import { marker } from '../core/route-drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const gap = demo.slider('Open side', 0, 5, 2)
  const side = demo.slider('Section size', 2, 16, 8)
  still(demo, [gap, side], (ctx, gap, side) => {
    const mask = chamber(side, gap)
    fitDiagram(ctx)
    const net = [[-1,0],[1,0],[0,-1],[0,1],[0,0],[2,0]]
    for (const [i,[dx,dy]] of net.entries()) {
      const x = (dx - .5) * 103, y = dy * 103
      const bright = mask & (1 << i)
      const w = 98 / side
      for (let z = 0; z < side; z++) for (let t = 0; t < side; t++) {
        ctx.fillStyle = bright ? gem[1] : gem[0]
        ctx.fillRect(x - 49 + t * w, y - 49 + z * w, w - 1.2, w - 1.2)
      }
      marker(ctx, [x,y], 22, '#0b213e')
      label(ctx, [x,y], ['−X','+X','−Z','+Z','+Y','−Y'][i], bright ? gem[1] : '#96afd0')
    }
    demo.stats({ Mask: mask.toString(2).padStart(6, '0'), 'Candidate cells': side ** 2 })
  })
}
