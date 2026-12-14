import { GlMeshBatches } from '../webgl/batches.js'
import { VoxelVertices } from './vertices.js'
import { SectionSet, type SectionView, type VoxelSection } from './section-set.js'

export type { VoxelSection } from './section-set.js'

/** Match VoxelVertices without expanding the signed origin or converting colors on the CPU. */
function attributes(gl: WebGL2RenderingContext) {
  for (let i = 0; i < 5; i++) gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0)
  gl.vertexAttribIPointer(1, 1, gl.INT, 32, 12)
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 16)
  gl.vertexAttribIPointer(3, 3, gl.BYTE, 32, 24)
  gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 32, 28)
}

/** Draw opaque sections with the same [0,w] projection and culling as the WebGPU path. */
export class GlVoxelSections {
  private readonly batches
  private readonly sections
  readonly glsl: string

  constructor(gl: WebGL2RenderingContext, options: { sectionSize: number, vertices: number, indices: number }) {
    const vertices = new VoxelVertices(options.sectionSize)
    this.batches = new GlMeshBatches(gl, { ...options, vertexStride: vertices.byteStride, attributes })
    this.sections = new SectionSet(vertices, this.batches)
    this.glsl = /* glsl */ `
      layout(location=0) in vec3 position;
      layout(location=1) in int section;
      layout(location=2) in vec2 uv;
      layout(location=3) in ivec3 normal;
      layout(location=4) in vec4 color;
      vec3 origin() {
        ivec3 bits = ivec3(section, section >> 10, section >> 20);
        return vec3(((bits & 1023) ^ 512) - 512) * ${options.sectionSize}.0;
      }
      vec4 clipPosition(vec4 p) { return vec4(p.xy, p.z * 2. - p.w, p.w); }
    `
  }

  /** Supply a vertex shader that calls clipPosition after projection. Empty selections skip bind. */
  draw<S extends VoxelSection>(sections: readonly S[], view: SectionView<S>) {
    const visible = this.sections.select(sections, view)
    if (visible) return this.batches.draw(visible)
  }

  remove(section: VoxelSection) { this.sections.remove(section) }
  dispose() { this.sections.dispose() }
}
