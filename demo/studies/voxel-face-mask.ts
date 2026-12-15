import { hollow } from '../../examples/voxel-face-mask.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { board } from '../terrain/drawing.js'
import { gem, label } from './blocks.js'

export default function preview(demo: DemoContext) {
  const radius = demo.slider('Cavity radius', 1, 6, 4, 0.25)
  const row = demo.slider('Layer', 0, 12, 6)
  still(demo, [radius, row], (ctx, radius, row) => {
    const side = 13
    const masks = hollow(side, radius)
    const bits = (n: number) => n.toString(2).split('1').length - 1
    let faces = 0
    const at = board(ctx, side, side, (x, z) => {
      const mask = masks[x + z * side + row * side ** 2]
      faces += bits(mask)
      const air = Math.hypot(x - 6, z - 6, row - 6) <= radius
      return air ? '#0a1831' : gem[bits(mask)]
    })
    for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
      const mask = masks[x + z * side + row * side ** 2]
      if (mask) label(ctx, at(x + .5,z + .5), String(bits(mask)), '#092547', 13)
    }
    demo.stats({ Faces: faces, 'Full layer': side ** 2 * 6 })
  })
}
