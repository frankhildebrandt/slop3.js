import { VoxelVertices } from 'slop3.js/voxel/vertices'

/** Pack one triangle in the section immediately west of the origin. */
export function voxelTriangle() {
  const layout = new VoxelVertices(16)
  const words = layout.pack({
    positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
    normals: new Int8Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
    colors: new Uint8Array([255, 80, 0, 255, 190, 0, 255, 240, 0]),
    uv: new Float32Array([0, 0, 1, 0, 0, 1]),
  }, -16, 0, 0)
  return { words, byteStride: layout.byteStride, wgsl: layout.wgsl }
}
