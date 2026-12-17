import { DepthOfField } from 'slop3.js/post/depth-of-field'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function depthOfField(view: FrameView) {
  const pass = new DepthOfField(view)
  pass.configure(1)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number, time: number) {
      pass.render(gl, amount > .6 ? 'cinematic' : 'subtle', input.texture, output, time)
    },
    dispose: () => pass.dispose(),
  }
}
