import { TemporalAntialiasing } from 'slop3.js/post/temporal-aa'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function temporalAntialiasing(view: FrameView, width: number, height: number) {
  const pass = new TemporalAntialiasing(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget) {
      return pass.render(gl, input.texture)
    },
    dispose: () => pass.dispose(),
  }
}
