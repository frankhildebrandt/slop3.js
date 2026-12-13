import { installNativePass, type NativePass } from 'slop3.js/three/native-pass'
import type { Camera, Scene, WebGPURenderer } from 'three/webgpu'

/**
 * Supply a vertex_index triangle pipeline matching the pass formats and sample count.
 * Call the returned function before disposing the renderer.
 */
export function installTriangle(renderer: WebGPURenderer, scene: Scene, camera: Camera,
  pipelineFor: (pass: NativePass) => GPURenderPipeline) {
  return installNativePass(renderer, scene, (pass, view) => {
    if (view !== camera) return
    pass.encoder.setPipeline(pipelineFor(pass))
    pass.encoder.draw(3)
    return { calls: 1, triangles: 1 }
  })
}
