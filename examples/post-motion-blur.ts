import { MotionBlur } from 'slop3.js/post/motion-blur'
import type { FrameView } from 'slop3.js/post/frame-view'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function motionBlur(view: FrameView) {
  const pass = new MotionBlur(view)
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number) {
      pass.render(gl, amount > .6 ? 'cinematic' : 'subtle', input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
