import { expect, test, vi } from 'vitest'
import { GlVoxelSections } from '../src/voxel/webgl-sections.js'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'

test('use the same bounds, packed upload and projection for WebGL 2 voxel sections', () => {
  const write = vi.fn(), bind = vi.fn()
  const gl = {
    createVertexArray: () => ({}), createBuffer: () => ({}), bindBuffer() {}, bindVertexArray() {}, bufferData() {},
    bufferSubData: write, deleteBuffer() {}, deleteVertexArray() {}, drawElements() {}, getExtension: () => null,
    enableVertexAttribArray() {}, vertexAttribPointer() {}, vertexAttribIPointer() {},
  } as unknown as WebGL2RenderingContext
  const scene = new GlVoxelSections(gl, { sectionSize: 4, vertices: 24, indices: 36 })
  const cube = new SurfaceBuffer(cubeFaces)
  cube.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], () => 0)
  const a = { x: -4, y: 0, z: 4, surface: cube.pack()! }
  const b = { ...a, z: -4 }
  const camera = {
    projection: [.125, 0, 0, 0, 0, .125, 0, 0, 0, 0, .125, 0, 0, 0, 0, 1],
    view: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], bind,
  }
  expect(scene.draw([b], camera)).toBeUndefined()
  expect(write).not.toHaveBeenCalled()
  expect(scene.draw([a, b], camera)).toEqual({ calls: 1, triangles: 12 })
  expect(scene.draw([a], camera)).toEqual({ calls: 1, triangles: 12 })
  expect(write).toHaveBeenCalledTimes(2)
  expect(bind).toHaveBeenCalledTimes(2)
  scene.remove(a)
  scene.draw([{ ...a }], camera)
  expect(write).toHaveBeenCalledTimes(4)
  scene.dispose()
})
