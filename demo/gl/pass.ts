import { glProgram } from 'slop3.js/webgl/program'
import type { Frame } from '../gpu/effects/render.js'

const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(corner, 0., 1.);
}`

const header = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size, look;
uniform float time, travel;
uniform vec4 dial;
uniform sampler2D source;
uniform highp sampler2D previous;
uniform highp sampler3D volume;
out vec4 pixel;
`

/** Compile once. Bind the current image to texture unit zero and the previous sample to one. */
export function pass(gl: WebGL2RenderingContext, fragment: string) {
  const { program, dispose } = glProgram(gl, { vertex, fragment: header + fragment })
  const at = (name: string) => gl.getUniformLocation(program, name)
  const previous = at('previous')
  const volume = at('volume')
  gl.useProgram(program)
  gl.uniform1i(previous, 1)
  gl.uniform1i(volume, 2)
  const size = at('size'), look = at('look'), time = at('time'), travel = at('travel'), dial = at('dial')
  return {
    draw(frame: Frame, seconds = frame.time) {
      gl.useProgram(program)
      gl.uniform2f(size, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.uniform2f(look, frame.look[0], frame.look[1])
      gl.uniform1f(time, seconds)
      gl.uniform1f(travel, frame.travel)
      const [a, b, c, d] = frame.values
      gl.uniform4f(dial, a * .01, b * .01, c * .01, d * .01)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose,
  }
}

/** Keep the intermediate color buffer only while a two-pass scene is visible. */
export function target(gl: WebGL2RenderingContext, width: number, height: number) {
  const texture = gl.createTexture()
  const buffer = gl.createFramebuffer()
  function dispose() {
    gl.deleteFramebuffer(buffer)
    gl.deleteTexture(texture)
  }
  if (!texture || !buffer) {
    dispose()
    throw new Error('Cannot allocate a WebGL 2 color buffer.')
  }
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
    dispose()
    throw new Error('WebGL 2 color buffer unavailable.')
  }
  return { texture, buffer, width, height, dispose }
}
