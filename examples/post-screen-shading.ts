import { ScreenShading } from 'slop3.js/post/screen-shading'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function screenShading(view: FrameView) {
  const pass = new ScreenShading(view)
  pass.configure(false, true)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget) {
      pass.render(gl, input.texture, null, output)
    },
    dispose: () => pass.dispose(),
  }
}
