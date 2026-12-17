import { Present } from 'slop3.js/post/present'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function present() {
  const pass = new Present()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, amount: number, time: number) {
      pass.render(gl, input.texture, 'light', amount > .5, time)
    },
    dispose: () => pass.dispose(),
  }
}
