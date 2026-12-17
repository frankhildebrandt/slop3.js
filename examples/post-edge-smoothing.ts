import { EdgeSmoothing } from 'slop3.js/post/edge-smoothing'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function edgeSmoothing() {
  const pass = new EdgeSmoothing()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget) {
      pass.setSize(input.width, input.height, false)
      pass.render(gl, 'fxaa', input, output)
    },
    dispose: () => pass.dispose(),
  }
}
