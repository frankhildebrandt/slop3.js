import { DiffuseSky } from 'slop3.js/three/diffuse-sky'
import type { Mesh, Scene, WebGLRenderer, Vector3 } from 'three'

export function skylight(scene: Scene, dome: Mesh) {
  const sky = new DiffuseSky(dome, { size: 16, intensity: .4 })
  scene.add(sky.probe)
  return {
    update(gl: WebGLRenderer, eye: Vector3, seconds: number, enabled = true) {
      if (!enabled) {
        sky.probe.visible = false
        return
      }
      sky.update(gl, eye, seconds)
      sky.probe.visible = sky.ready
    },
    dispose: () => sky.dispose(),
  }
}
