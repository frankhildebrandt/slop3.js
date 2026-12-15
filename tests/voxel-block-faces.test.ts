import { expect, test } from 'vitest'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'
import { BlockFaces } from '../src/voxel/block-faces.js'

const top = cubeFaces[4]
const atlas = { tilesPerSide: 2, tileSize: 6, gutter: 1 }

test('appends indexed faces using the same padded corners as SurfaceBuffer', () => {
  const mesh = new SurfaceBuffer(cubeFaces, atlas)
  const reference = new SurfaceBuffer(cubeFaces, atlas)
  const blocks = new BlockFaces(atlas)
  for (const face of cubeFaces) {
    blocks.append(mesh, face, 1, -2, 3, 1)
    reference.face([1, -2, 3], face.vertices, face.normal, 1)
  }
  expect(mesh.pack()).toEqual(reference.pack())
  expect(() => blocks.append(mesh, top, 0, 0, 0, 4)).toThrow(RangeError)
  expect(() => new BlockFaces({ ...atlas, gutter: -1 })).toThrow(RangeError)
})

test('combines XZ corner tint with direction and turns the UVs parallel to the grain', () => {
  const mesh = new SurfaceBuffer(cubeFaces)
  const blocks = new BlockFaces(atlas, { side: 2, base: .5, variation: [0, .25, .5, 0] })
  blocks.append(mesh, { ...top, shade: .5 }, 0, 0, 0, 0, { grain: 'x' })
  expect(mesh.colors.filter((_, i) => !(i % 3))).toEqual([128,64,96,64])
  expect(mesh.uv).toEqual([7/16,9/16,7/16,15/16,1/16,15/16,1/16,9/16])
})

test('fans sloped caps around a new center, keeping the next face index intact', () => {
  const mesh = new SurfaceBuffer(cubeFaces)
  const blocks = new BlockFaces(atlas)
  blocks.append(mesh, top, 1, 3, 5, 2, { heights: [0, .5, 1, .25], center: .625 })
  blocks.append(mesh, top, 0, 0, 0, 0)
  expect(mesh.positions.slice(0, 15)).toEqual([1,4,6, 2,3.25,6, 2,3.5,5, 1,3,5, 1.5,3.625,5.5])
  expect(mesh.indices).toEqual([0,1,4, 1,2,4, 2,3,4, 3,0,4, 5,6,7, 5,7,8])
  expect(mesh.uv.slice(8, 10)).toEqual([.25, .25])
  expect(mesh.pack()?.normals).toHaveLength(27)
})
