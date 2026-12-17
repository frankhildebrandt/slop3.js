import { DataTexture } from 'three'
import { prepare } from '../../examples/three-startup.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ gl, scene, camera, dais }) => {
    const texture = new DataTexture(new Uint8Array([
      112, 228, 245, 255, 25, 82, 205, 255, 25, 82, 205, 255, 112, 228, 245, 255,
    ]), 2, 2)
    texture.needsUpdate = true
    const base = dais.material
    const enamel = base.clone()
    enamel.map = texture
    enamel.color.setHex(0xffffff)
    dais.material = enamel
    const step = prepare(gl, scene, camera, texture, dais)
    return {
      prepare(amount, _, enabled) {
        const ready = enabled && step().ready
        dais.material = ready ? enamel : base
        dais.scale.x = dais.scale.z = 1 + .6 * amount
        if (enabled && !ready) demo.request()
      },
      dispose() {
        dais.material = base
        texture.dispose()
        enamel.dispose()
      },
    }
  }, 'Surface scale')
}
