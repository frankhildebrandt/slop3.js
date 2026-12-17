import { DataTexture, MeshLambertMaterial, Vector2, Vector3 } from 'three'
import { cast } from '../../examples/three-height-shadows.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ scene }) => {
    const side = 64
    const heights = new Uint8Array(side * side * 4)
    for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
      const ridge = Math.max(0, 1 - Math.abs(x - 43) / 5)
      heights[4 * (z * side + x)] = 32 + Math.round(ridge * (13 + Math.cos(z) * 7))
    }
    const texture = new DataTexture(heights, side, side)
    texture.needsUpdate = true
    const map = {
      lodElevation: { value: texture }, rayMapOrigin: { value: new Vector2(-32, -32) },
      rayMapSize: { value: new Vector2(side, side) }, rayMapSamples: { value: new Vector2(side, side) },
      rayMapSpacing: { value: 1 },
    }
    const material = new MeshLambertMaterial({ color: 0xe7d5d9 })
    const rays = cast(map, material, .45)
    const original = scene.children.flatMap(item =>
      'material' in item && item.material instanceof MeshLambertMaterial ? [{ item, base: item.material }] : [])
    for (const { item } of original) item.material = material
    const direction = new Vector3()
    return {
      prepare(amount, _, enabled) {
        rays.configure(enabled)
        rays.update(direction.set(1, .06 + amount * 1.4, 0).normalize(), enabled ? .93 : 0)
      },
      dispose() {
        for (const { item, base } of original) item.material = base
        material.dispose()
        texture.dispose()
      },
    }
  }, 'Sun slope')
}
