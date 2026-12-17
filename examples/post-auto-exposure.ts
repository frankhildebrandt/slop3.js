import { AutoExposure } from 'slop3.js/post/auto-exposure'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function autoExposure() {
  const pass = new AutoExposure()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, time: number) {
      pass.update(gl, input.texture, time)
      return pass.texture
    },
    dispose: () => pass.dispose(),
  }
}
