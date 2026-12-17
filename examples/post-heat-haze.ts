import { HeatHaze } from 'slop3.js/post/heat-haze'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function heatHaze(view: FrameView) {
  const pass = new HeatHaze(view)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, time: number) {
      pass.render(gl, input.texture, output, time)
    },
    dispose: () => pass.dispose(),
  }
}
