import { batchUniformUploads } from 'slop3.js/three/uniform-uploads'
import type { Camera, Scene, WebGPURenderer } from 'three/webgpu'

/** Install once after renderer.init(). Call dispose when the render loop stops. */
export function batchedView(renderer: WebGPURenderer, scene: Scene, camera: Camera) {
  const dispose = batchUniformUploads(renderer.backend)
  return { render: () => renderer.render(scene, camera), dispose }
}
