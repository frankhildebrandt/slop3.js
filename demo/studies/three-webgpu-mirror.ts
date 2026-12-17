import { Mesh, MeshBasicNodeMaterial } from 'three/webgpu'
import { pool } from '../../examples/three-webgpu-mirror.js'
import type { DemoContext } from '../context.js'
import { rendererFor } from '../gpu/three.js'
import { courtyard } from './courtyard.js'

export default async function preview(demo: DemoContext) {
  if (demo.backend === 'webgl2') {
    const gl = await import('./three-webgl-mirror.js')
    if (!demo.signal.aborted) gl.default(demo)
    return
  }
  const { canvas, renderer } = await rendererFor(demo)
  demo.signal.throwIfAborted()
  const art = courtyard(renderer)
  const { camera, scene, water, sky } = art
  const travel = demo.slider('Sun travel', 0, 1, .74, .01)
  const enabled = demo.toggle('Effect', true)
  const { mirror, color } = pool(0, Math.max(canvas.width, 2))
  const material = new MeshBasicNodeMaterial()
  material.colorNode = color
  const surface = new Mesh(water.geometry, material)
  surface.scale.copy(water.scale)
  surface.position.copy(water.position)
  scene.add(surface)
  let w = 0, h = 0
  demo.onDispose(() => {
    surface.removeFromParent()
    mirror.dispose()
    material.dispose()
    art.dispose()
  })
  demo.frame((_, time) => {
    if (canvas.width !== w || canvas.height !== h) {
      w = canvas.width
      h = canvas.height
      renderer.setSize(w, h, false)
      mirror.setSize(w, h)
    }
    art.pose(w / h, time, travel())
    surface.visible = false
    water.visible = !enabled()
    mirror.capture(renderer, scene, camera, sky, time, true, enabled())
    surface.visible = enabled()
    renderer.render(scene, camera)
    demo.stats({ Mirror: enabled() ? 'On' : 'Off', Draws: enabled() ? mirror.drawn.calls : 0 })
  })
}
