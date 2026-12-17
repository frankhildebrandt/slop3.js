import { TemporalAntialiasing } from 'slop3.js/post/temporal-aa'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { PerspectiveCamera, WebGLRenderer, WebGLRenderTarget } from 'three'

export function temporalAntialiasing(view: FrameView, width: number, height: number) {
  const pass = new TemporalAntialiasing(view)
  pass.setSize(width, height)
  return {
    /** Apply one subpixel sample to a fresh projection before recording the frame view. */
    jitter: (camera: PerspectiveCamera) => pass.jitter(camera, width, height),
    draw(gl: WebGLRenderer, input: WebGLRenderTarget) {
      return pass.render(gl, input.texture)
    },
    dispose: () => pass.dispose(),
  }
}
