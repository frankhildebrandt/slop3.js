import { expect, test } from 'vitest'
import { indexedNormals } from '../src/geometry.js'
import { cubeFaces, quadUV, SurfaceBuffer } from '../src/voxel/surfaces.js'
import { VoxelVertices } from '../src/voxel/vertices.js'

test('a translated cuboid produces outward triangles and tight local bounds', () => {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(14, 17, -1, [[.25, 0, .25], [.75, 1.5, .75]], () => 0)
  const mesh = buffer.pack()!
  expect(mesh.bounds).toEqual([[14.25, 17, -.75], [14.75, 18.5, -.25]])
  expect(mesh.indices).toHaveLength(36)
  expect(mesh.colors).toEqual(new Uint8Array(72).fill(255))
  expect(indexedNormals(mesh.positions, mesh.indices)).toEqual(new Float32Array(mesh.normals))
  expect(new VoxelVertices(16).pack(mesh, 16, 0, -16).byteLength).toBe(24 * 32)
})

test('hidden faces emit no vertices and an empty buffer packs to undefined', () => {
  const buffer = new SurfaceBuffer(cubeFaces)
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], () => undefined)
  expect(buffer.pack()).toBeUndefined()
  expect(buffer.positions).toHaveLength(0)
})

test('atlas UVs account for row, column, gutter and vertical orientation', () => {
  const buffer = new SurfaceBuffer(cubeFaces, { tilesPerSide: 2, tileSize: 6, gutter: 1 })
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], ([, y]) => y > 0 ? 3 : undefined)
  const mesh = buffer.pack()!
  expect(mesh.indices).toEqual(new Uint32Array([0, 1, 2, 0, 2, 3]))
  expect([...mesh.uv]).toEqual([9, 1, 15, 1, 15, 7, 9, 7].map(n => n / 16))
})

test('custom face brightness and triangle UVs survive packing without mutating earlier snapshots', () => {
  const buffer = new SurfaceBuffer([{ ...cubeFaces[0], shade: .5 }])
  buffer.cuboid(0, 0, 0, [[0, 0, 0], [1, 1, 1]], () => 0)
  const first = buffer.pack()!
  buffer.face([2, 0, -1], [[0, 0, 0], [1, 0, 0], [0, 1, 0]], [0, 0, 1], 0, .25, [quadUV[0], quadUV[1], quadUV[3]])
  const mesh = buffer.pack()!
  expect(first.colors).toEqual(new Uint8Array(12).fill(128))
  expect(first.indices).toHaveLength(6)
  expect(mesh.indices.slice(-3)).toEqual(new Uint32Array([4, 5, 6]))
  expect(mesh.colors.slice(-9)).toEqual(new Uint8Array(9).fill(64))
  expect(mesh.uv.slice(-6)).toEqual(new Float32Array([0, 0, 1, 0, 0, 1]))
  expect(mesh.bounds).toEqual([[0, 0, -1], [3, 1, 1]])
})

test('invalid layouts, faces and incomplete custom buffers are rejected', () => {
  expect(() => new SurfaceBuffer(cubeFaces, { tilesPerSide: 0, tileSize: 16 })).toThrow(/atlas/)
  expect(() => new SurfaceBuffer(cubeFaces, { tilesPerSide: 2, tileSize: 1, gutter: -1 })).toThrow(/atlas/)
  const buffer = new SurfaceBuffer(cubeFaces)
  const { vertices, normal } = cubeFaces[0]
  expect(() => buffer.face([0, 0, 0], vertices, normal, 1)).toThrow(/tile/)
  expect(() => buffer.face([0, 0, 0], vertices, normal, 0, 2)).toThrow(/brightness/)
  expect(() => buffer.face([0, 0, 0], [], normal, 0)).toThrow(/triangle/)
  expect(() => buffer.face([0, 0, 0], vertices, normal, 0, 1, [])).toThrow(/UV/)
  expect(() => buffer.face([0, 0, 0], vertices, normal, 0, 1, [[0, 1], [0, 0], [1], [1, 1]])).toThrow(/UV/)
  expect(buffer.positions).toHaveLength(0)
  buffer.indices.push(0)
  expect(() => buffer.pack()).toThrow(/Incomplete/)
})
