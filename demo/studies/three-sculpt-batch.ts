import { MeshStandardMaterial } from 'three'
import { lantern } from '../../examples/three-sculpt-batch.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ scene, dial }) => {
    const body = new MeshStandardMaterial({ vertexColors: true, emissive: 0xff740a, emissiveIntensity: 1.14 })
    const trim = new MeshStandardMaterial({ vertexColors: true, metalness: .48, roughness: .3 })
    const lamp = lantern(body, trim, 1)
    lamp.position.set(0, 2.45, .2)
    lamp.scale.setScalar(2.32)
    lamp.castShadow = true
    scene.add(lamp)
    let last = 0
    return {
      prepare(amount, time, enabled) {
        lamp.visible = enabled
        dial.visible = !enabled
        const height = .36 + .93 * amount
        if (last !== height) {
          lamp.geometry.dispose()
          lamp.geometry = lantern(body, trim, height).geometry
          last = height
        }
        lamp.rotation.y = Math.sin(time) * .44 - .48
      },
      dispose() {
        scene.remove(lamp)
        dial.visible = true
        lamp.geometry.dispose()
        body.dispose()
        trim.dispose()
      },
    }
  }, 'Lantern height', .52)
}
