import { LensWeather } from 'slop3.js/post/lens-weather'
import type { WebGLRenderer, WebGLRenderTarget } from 'three'

export function lensWeather() {
  const pass = new LensWeather()
  return {
    draw(gl: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget, amount: number, time: number) {
      pass.render(gl, { rain: amount, frost: amount * .2, underwater: 0 }, input.texture, output, time)
    },
    dispose: () => pass.dispose(),
  }
}
