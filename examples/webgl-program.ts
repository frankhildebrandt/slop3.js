import { glProgram, type GlShaders } from 'slop3.js/webgl/program'

/** A single vec4 uses the same packed bytes for WGSL and std140. */
export function fullscreen(gl: WebGL2RenderingContext, shaders: GlShaders) {
  const { bind, dispose } = glProgram(gl, shaders)
  const buffer = gl.createBuffer()
  if (!buffer) {
    dispose()
    throw new Error('Uniform buffer unavailable.')
  }
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer)
  gl.bufferData(gl.UNIFORM_BUFFER, 16, gl.DYNAMIC_DRAW)
  const use = bind([{ buffer }])
  const values = new Float32Array(4)
  return {
    draw(time: number, pitch: number) {
      values.set([gl.drawingBufferWidth, gl.drawingBufferHeight, time, pitch])
      gl.viewport(0, 0, values[0], values[1])
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer)
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, values)
      use()
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      dispose()
    },
  }
}
