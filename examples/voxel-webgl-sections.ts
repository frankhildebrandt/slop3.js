import { GlVoxelSections, type VoxelSection } from 'slop3.js/voxel/webgl-sections'
import { glProgram } from 'slop3.js/webgl/program'

/** Draw the same immutable terrain through a WebGL 2 canvas with depth enabled. */
export function glTerrain(gl: WebGL2RenderingContext, sectionSize: number, all: readonly VoxelSection[]) {
  const sections = new GlVoxelSections(gl, {
    sectionSize,
    vertices: all.reduce((sum, { surface }) => sum + surface.positions.length / 3, 0),
    indices: all.reduce((sum, { surface }) => sum + surface.indices.length, 0),
  })
  const shader = glProgram(gl, {
    vertex: `#version 300 es
      ${sections.glsl}
      uniform mat4 projection, view;
      out vec3 rgb;
      void main() {
        gl_Position = clipPosition(projection * view * vec4(origin() + position, 1.));
        rgb = color.rgb * (.74 + dot(vec3(normal), vec3(-.14, .26, .08)));
      }`,
    fragment: `#version 300 es
      precision highp float;
      in vec3 rgb;
      out vec4 pixel;
      void main() { pixel = vec4(rgb, 1.); }`,
  })
  const p = gl.getUniformLocation(shader.program, 'projection')
  const v = gl.getUniformLocation(shader.program, 'view')
  gl.enable(gl.DEPTH_TEST)
  return {
    draw(items: readonly VoxelSection[], projection: number[], view: number[]) {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      return sections.draw(items, { projection, view, bind() {
        gl.useProgram(shader.program)
        gl.uniformMatrix4fv(p, false, projection)
        gl.uniformMatrix4fv(v, false, view)
      } })
    },
    remove: (item: VoxelSection) => sections.remove(item),
    dispose() { sections.dispose(); shader.dispose() },
  }
}
