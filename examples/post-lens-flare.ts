import { LensFlare } from 'slop3.js/post/lens-flare'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function lensFlare(view: FrameView, width: number, height: number) {
  const pass = new LensFlare(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget) {
      pass.render(gl, input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
