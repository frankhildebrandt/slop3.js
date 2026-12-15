import { expect, test } from 'vitest'
import { BlockFaces } from '../src/voxel/block-faces.js'
import { cubeFaces, SurfaceBuffer } from '../src/voxel/surfaces.js'
import type { WaterVertex } from '../src/voxel/water-vertices.js'
import { WaterMesh } from '../src/voxel/water-mesh.js'

const blocks = new BlockFaces({ tilesPerSide: 1, tileSize: 8 })

function pond(at: (x: number, y: number, z: number) => WaterVertex) {
  return new WaterMesh(new SurfaceBuffer(cubeFaces), blocks, { at }, {
    base: -4, waterline: -2, swell: x => x ? 255 : 0,
  })
}

test('packs swell only at full surface corners and tracks flat open tops', () => {
  const water = pond(x => ({ height: x ? 1 : .5, depth: x + 1, flow: [.5, 0, 0] }))
  expect(water.pack()).toBeUndefined()
  water.append(cubeFaces[4], 0, -2, 0, 0, 1)
  const mesh = water.pack()!
  expect(water.onlySeaTops).toBe(true)
  expect([...mesh.depth]).toEqual([1,2,2,1])
  expect([...mesh.swell]).toEqual([0,255,255,0])
  expect(mesh.positions[1]).toBe(2.5)
  expect(mesh.flow.length).toBe(mesh.positions.length)
  water.append(cubeFaces[4], 0, -3, 0, 0, 1)
  expect(water.onlySeaTops).toBe(false)
  expect(mesh.indices.length).toBe(6)
})

test('fans ramps with averaged optics and clears the center on the next flat face', () => {
  const water = pond((x, _, z) => ({ height: x || z ? 1 : 0, depth: 2 + x + z, flow: [x, z, x * z] }))
  water.append(cubeFaces[4], 0, -2, 0, 0, .75)
  water.append(cubeFaces[4], 1, -2, 0, 0, 1)
  const mesh = water.pack()!
  expect(water.onlySeaTops).toBe(false)
  expect(mesh.depth.length).toBe(9)
  expect(mesh.indices.length).toBe(18)
  expect(mesh.depth[4]).toBe(3)
  expect(mesh.positions[13]).toBe(2.75)
  expect([...mesh.flow.slice(12, 15)]).toEqual([.5, .5, .25])
  expect(mesh.swell[4]).toBe(0)
})

test('joins supported steps to lower optics and omits collapsed walls', () => {
  const water = pond((x, y) => ({ height: y < -2 || x ? 1 : 0, depth: -y, flow: [1, 0, .25] }))
  water.append(cubeFaces[0], 0, -2, 0, 0, 1)
  expect(water.pack()).toBeUndefined()
  water.append(cubeFaces[1], 0, -2, 0, 0, 1, true)
  const mesh = water.pack()!
  expect([...mesh.depth]).toEqual([3,3,2,2])
  expect([...mesh.flow]).toEqual([1,0,-1, 1,0,-1, 1,0,-1, 1,0,-1])
  expect(mesh.indices).toHaveLength(6)
})
