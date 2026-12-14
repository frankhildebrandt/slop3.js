import { Assembly } from 'slop3.js/three/assembly'
import { BoxGeometry, type Material } from 'three'

export function pavilion(steps: number, palette: Material[]) {
  const model = new Assembly()
  for (let i = 0; i < steps; i++) {
    const width = 286 - 218 * i / steps
    const slab = new BoxGeometry(width, 176 / steps, width * .78)
    slab.translate(0, (i + .5) * 216 / steps - 108, 0)
    model.add(palette[i % palette.length], slab)
  }
  return model.build()
}
