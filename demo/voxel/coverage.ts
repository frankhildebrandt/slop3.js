import { survey } from '../../examples/voxel-coverage.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'

export default function coverage(demo: DemoContext) {
  const radius = demo.slider('Radius', 2, 15, 9)
  const center = demo.slider('Center', 0, 39, 19)
  const update = survey(40)
  still(demo, [radius, center], (ctx, r, x) => {
    const grid = update(x, 20, r)
    for (let z = 7; z < 34; z++) for (let col = 0; col < 40; col++) {
      const i = z * 40 + col, t = grid.edge[i] / 255
      const line = 1 - Math.abs(t * 2 - 1)
      ctx.fillStyle = 'rgb(' + [14 + 26 * t + line * 203, 35 + 165 * t + line * 67, 61 + 126 * t - line * 66] + ')'
      const px = col * 14 - 280, pz = (z - 20) * 14 - 7
      ctx.fillRect(px, pz, 12.8, 12.8)
      if (grid.isBorder(col, z)) {
        ctx.fillStyle = '#fff3ba'
        ctx.fillRect(px + 4.4, pz + 4.4, 4, 4)
      }
    }
    ctx.beginPath()
    ctx.arc(x * 14 - 274, 0, 6, 0, Math.PI * 2)
    ctx.fillStyle = 'white'
    ctx.fill()
    demo.stats({ Resident: grid.active.size, Grid: '40 × 40' })
  })
}
