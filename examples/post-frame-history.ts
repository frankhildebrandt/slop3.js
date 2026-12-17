import { FrameHistory } from 'slop3.js/post/frame-history'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget, PerspectiveCamera } from 'three'

export function frameHistory(view: FrameView, width: number, height: number) {
  const pass = new FrameHistory(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, camera: PerspectiveCamera) {
      pass.capture(gl, input.texture, camera)
      pass.prepare(true, camera)
      return pass.uniforms
    },
    dispose: () => pass.dispose(),
  }
}
