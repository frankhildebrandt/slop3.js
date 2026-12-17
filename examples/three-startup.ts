import { RenderStartup } from 'slop3.js/three/startup'
import type { Camera, Mesh, Scene, Texture, WebGLRenderer } from 'three'

export function prepare(gl: WebGLRenderer, scene: Scene, camera: Camera, map: Texture, mesh: Mesh) {
  const startup = new RenderStartup(gl, scene, camera)
  const steps = [{ texture: map, label: 'Albedo' }, { object: mesh, label: 'Surface' }]
  return () => ({ ready: startup.advance('view', steps), stage: startup.stage })
}
