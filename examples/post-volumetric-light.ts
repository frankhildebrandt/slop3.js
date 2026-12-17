import { VolumetricLight } from 'slop3.js/post/volumetric-light'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget, PerspectiveCamera } from 'three'

export function volumetricLight(view: FrameView, width: number, height: number) {
  const pass = new VolumetricLight(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number, camera: PerspectiveCamera) {
      const sunWorld = view.sunView.clone().transformDirection(camera.matrixWorld)
      pass.render(gl, 'dense', null, sunWorld, amount, input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
