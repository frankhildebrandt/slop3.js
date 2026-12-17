import { LightShafts } from 'slop3.js/post/light-shafts'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function lightShafts(view: FrameView, width: number, height: number) {
  const pass = new LightShafts(view)
  pass.setSize(width, height)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget) {
      pass.render(gl, input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
