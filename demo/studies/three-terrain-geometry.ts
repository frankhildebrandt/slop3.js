import { litTile } from '../../examples/three-terrain-geometry.js'
import type { DemoContext } from '../context.js'
import { still } from '../still.js'
import { block, project } from './blocks.js'

export default function preview(demo: DemoContext) {
  const light = demo.slider('Skylight byte', 0, 255, 182)
  still(demo, [light], (ctx, light) => {
    const value = litTile(light)
    const at = project(ctx, 8, 28, 57)
    for (let z = 0; z < 8; z++) for (let x = 0; x < 8; x++) {
      const y = Math.round(1.8 + Math.cos(x * .91 + z * .53) + Math.sin(z * .9))
      const intensity = value * (.44 + y * .14)
      const color = 'hsl(' + (237 - y * 15) + ' 73% ' + (11 + intensity * 69) + '%)'
      block(ctx, at, x, 0, z, color, .3 + y * .65)
    }
    demo.stats({ Packed: light, Decoded: value.toFixed(4), Bytes: 4 })
  })
}
