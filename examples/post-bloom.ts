import { Bloom } from 'slop3.js/post/bloom'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function bloom() {
  const pass = new Bloom()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, amount: number) {
      pass.configure(amount > .5 ? 'strong' : 'subtle', input.width, input.height)
      pass.render(gl, input)
    },
    dispose: () => pass.dispose(),
  }
}
