import { glProgram } from 'slop3.js/webgl/program'
import { shaders } from '../../../demo/gl/shaders.js'
import { uniform } from '../../../demo/gl/resources.js'
import { grid, waveFrame } from './backdrop.js'

/** The same triangle strips and premultiplied colors as the WebGPU surface. */
export async function glBackdrop(canvas: HTMLCanvasElement) {
  const [pair] = await shaders('backdrop')
  const gl = canvas.getContext('webgl2', { alpha: false, depth: false, antialias: false })
  if (!gl) throw new Error('WebGL 2 background unavailable.')
  const frame = waveFrame(canvas)
  const shader = glProgram(gl, pair)
  const input = uniform(gl, 16)
  const use = shader.bind([input])
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(1, 1, 1, 1)
  return {
    draw(time: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT)
      input.write(frame(time))
      use()
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (grid.columns + 1), grid.rows)
    },
    dispose() {
      input.dispose()
      shader.dispose()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
