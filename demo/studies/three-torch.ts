import { Mesh } from 'three'
import { candle } from '../../examples/three-torch.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ scene, lantern, dial }) => {
    const { clock, flame } = candle(3)
    flame.position.set(0, .67, 0)
    scene.add(flame)
    dial.visible = false
    return {
      prepare(amount, time, enabled) {
        clock.value = time
        flame.visible = enabled
        flame.scale.setScalar(5 + 13 * amount)
        lantern.intensity = enabled ? 15 + Math.sin(time * 21) * 2 : 0
      },
      dispose() {
        flame.removeFromParent()
        for (const mesh of flame.children) if (mesh instanceof Mesh) {
          mesh.geometry.dispose()
          mesh.material.dispose()
        }
      },
    }
  }, 'Height', .4)
}
