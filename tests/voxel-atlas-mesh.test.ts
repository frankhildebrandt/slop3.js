import { expect, test } from 'vitest'
import { AtlasMeshBuilder } from '../src/voxel/atlas-mesh.js'
import { GreedyFaces } from '../src/voxel/greedy.js'

const palette = Uint8Array.of(1, 2, 3, 200, 80, 5, 44, 66, 33, 30, 70, 100)

test('turn merged faces into independent transferable buffers with per-face light and atlas indices', () => {
  const builder = new AtlasMeshBuilder(palette, 2)
  const faces = new GreedyFaces(2)
  faces.add([0, 0, 1], 2, -1, 1)
  faces.add([1, 0, 1], 2, -1, 1)
  faces.flush(q => builder.quad(q, .5))
  const mesh = builder.pack()
  expect(mesh.indices).toEqual(Uint32Array.of(0, 2, 1, 0, 3, 2))
  expect([...mesh.positions.slice(6, 9)]).toEqual([2, 1, 1])
  expect([...mesh.normals.slice(0, 3)]).toEqual([0, 0, -1])
  expect([...mesh.colors.slice(0, 3)]).toEqual([100, 40, 3])
  expect(mesh.shades).toEqual(Uint8Array.of(128, 128, 128, 128))
  expect(mesh.tiles).toEqual(Uint16Array.of(1, 1, 1, 1))
  const moved = structuredClone(mesh, { transfer: Object.values(mesh).map(a => a.buffer) })
  expect(mesh.indices.byteLength).toBe(0)
  expect(builder.pack()).toEqual(moved)
})

const detail = {
  positions: Float32Array.of(0, 0, 0, 1, 0, 0, 0, .75, 0),
  normals: Int8Array.of(0, 0, 1, 0, 0, 1, 0, 0, 1),
  uv: Float32Array.of(.25, .25, .75, .75, 1, 0),
  colors: Uint8Array.of(255, 12, 12, 128, 0, 1, 0, 1, 2),
  indices: Uint32Array.of(0, 1, 2),
}

test('append indexed detail at an offset, converting bottom-up UV to top-down tiles even on the far edge', () => {
  const builder = new AtlasMeshBuilder(palette, 2)
  builder.surface(detail, [1, 2, 3])
  builder.surface(detail, [4, 2, 1])
  const mesh = builder.pack()
  expect([...mesh.positions.slice(-3)]).toEqual([4, 2.75, 1])
  expect([...mesh.tiles]).toEqual([2, 1, 3, 2, 1, 3])
  expect([...mesh.shades]).toEqual([255, 128, 0, 255, 128, 0])
  expect([...mesh.colors.slice(0, 9)]).toEqual([44, 66, 33, 100, 40, 3, 0, 0, 0])
  expect([...mesh.indices]).toEqual([0, 1, 2, 3, 4, 5])
})

test('reject incomplete detail and missing colors without retaining partial triangles', () => {
  expect(() => new AtlasMeshBuilder(palette, 3)).toThrow(RangeError)
  const out = new AtlasMeshBuilder(palette, 2)
  for (const data of [{ uv: Float32Array.of(0, 1) }, { indices: Uint32Array.of(0, 1, 3) },
    { uv: Float32Array.of(.5, 1, 0, 0, 0, -1) }]) {
    expect(() => out.surface({ ...detail, ...data }, [1, 0, 1])).toThrow(RangeError)
  }
  const faces = new GreedyFaces(1)
  faces.add([0, 0, 0], 0, 1, 4)
  expect(() => faces.flush(q => out.quad(q, 1))).toThrow(RangeError)
  expect(out.pack().positions).toHaveLength(0)
})
