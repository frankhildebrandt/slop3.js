import { ColorGrade } from 'slop3.js/post/color-grade'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function colorGrade() {
  const pass = new ColorGrade()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number) {
      pass.render(gl, {
        curve: 'filmic', exposure: 1, adaptation: null, saturation: 1, contrast: 1,
        vignette: true, aberration: false, equipment: null, whiteBalance: amount,
        nightVision: false, look: 'analog',
      }, input.texture, output)
    },
    dispose: () => pass.dispose(),
  }
}
