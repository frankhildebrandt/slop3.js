import {
  DataTexture, Float32BufferAttribute, Mesh, MeshStandardMaterial, TorusKnotGeometry,
} from 'three'
import { brushed } from '../../examples/three-surface-paint.js'
import type { DemoContext } from '../context.js'
import { exhibit } from './courtyard-gl.js'

export default function preview(demo: DemoContext) {
  exhibit(demo, ({ scene, dial }) => {
    const geometry = new TorusKnotGeometry(1.02, .38, 192, 44)
    const uv = geometry.getAttribute('uv')
    const ridge = Array.from({ length: uv.count }, (_, i) => .23 * Math.cos(uv.getY(i) * Math.PI * 18))
    geometry.setAttribute('paintCavity', new Float32BufferAttribute(ridge, 1))
    const map = new DataTexture(new Uint8Array([249, 202, 97, 255]), 1, 1)
    map.needsUpdate = true
    const base = new MeshStandardMaterial({ map, roughness: .36 })
    const brushedGold = base.clone()
    let tint = { value: 3 }
    brushedGold.onBeforeCompile = shader => {
      brushed(shader, tint.value)
      tint = shader.uniforms.paintStrength
    }
    const knot = new Mesh(geometry, brushedGold)
    scene.add(knot)
    dial.visible = false
    return {
      prepare(amount, time, enabled) {
        knot.material = enabled ? brushedGold : base
        tint.value = amount * 7
        knot.position.copy(dial.position)
        knot.rotation.set(.26, .31 * Math.sin(time), time * .24)
      },
      dispose() {
        dial.visible = true
        scene.remove(knot)
        geometry.dispose()
        map.dispose()
        base.dispose()
        brushedGold.dispose()
      },
    }
  }, 'Crease strength')
}
