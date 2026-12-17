import { IndirectLight } from 'slop3.js/post/indirect-light'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function indirectLight(view: FrameView, width: number, height: number) {
  const pass = new IndirectLight(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number) {
      pass.render(gl, amount > .6 ? 'strong' : 'on', input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
