import { GlMeshBatches, type GlMeshHandle } from 'slop3.js/webgl/batches'
import { glProgram } from 'slop3.js/webgl/program'

/** Draw interleaved prisms with six floats per vertex. The caller selects the visible subset. */
export function waves(gl: WebGL2RenderingContext, vertices: number, indices: number) {
  const shader = glProgram(gl, {
    vertex: `#version 300 es
      layout(location=0) in vec2 center;
      layout(location=1) in vec2 corner;
      layout(location=2) in vec2 face;
      uniform vec4 wave;
      out vec3 color;
      void main() {
        float t = .5 + .5 * sin(.81 * length(center) - wave.z);
        vec2 offset = (center + corner) * vec2(1., .58);
        float h = face.x * (.45 + t * wave.w) - (.45 + wave.w) * .5;
        gl_Position = vec4((offset + vec2(0., h)) * wave.xy, 0., 1.);
        color = mix(vec3(.10,.86,.88), vec3(.21,.28,.97), t) * face.y;
      }`,
    fragment: `#version 300 es
      precision highp float;
      in vec3 color;
      out vec4 pixel;
      void main() { pixel = vec4(color, 1.); }`,
  })
  const wave = gl.getUniformLocation(shader.program, 'wave')
  const meshes = new GlMeshBatches(gl, { vertices, indices, vertexStride: 24, attributes(gl) {
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 24, i * 8)
    }
  } })
  return {
    upload: (data: Float32Array<ArrayBuffer>, local: Uint32Array<ArrayBuffer>) => meshes.upload(data, local),
    draw(visible: readonly GlMeshHandle[], values: Float32Array<ArrayBuffer>) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.useProgram(shader.program)
      gl.uniform4fv(wave, values)
      return meshes.draw(visible)
    },
    dispose() { meshes.dispose(); shader.dispose() },
  }
}
