import { crystalLight } from '../../examples/lighting-voxel-field.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'

export default function volume(demo: DemoContext) {
  const reach = demo.slider('Light radius', 4, 30, 17)
  const slice = demo.slider('Layer', 0, 18, 4)
  const side = 32
  let radius = 0
  let pixels: Uint8Array
  still(demo, [reach, slice], (ctx, r, y) => {
    if (r !== radius) pixels = crystalLight(side, radius = r)
    ctx.setTransform(ctx.getTransform().translate(0, -4).scale(1, .64).rotate(45))
    const tile = 13
    let lit = 0
    for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
      const i = (x + (y + z * side) * side) * 4
      const wall = x === 16 && z >= 8 && y <= 8
      ctx.fillStyle = wall ? '#556282' : 'rgb(' + [pixels[i] + 9, pixels[i+1] + 17, pixels[i+2] + 38] + ')'
      if (pixels[i+3]) lit++
      const px = (x - 16) * tile, pz = (z - 16) * tile
      ctx.fillRect(px, pz, tile - .8, tile - .8)
      if (pixels[i] > 147 || pixels[i+1] > 194) {
        ctx.fillStyle = '#fff9e1'
        ctx.fillRect(px + 4, pz + 4, 4, 4)
      }
    }
    demo.stats({ 'Illuminated cells': lit, Volume: side + '³' })
  })
}
