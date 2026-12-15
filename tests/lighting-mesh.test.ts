import { expect, test } from 'vitest'
import { meshLight } from '../src/lighting/mesh.js'

const wall = {
  positions: [0,0,0, 0,0,1, 0,1,0], normals: [-1,0,0, -1,0,0, -1,0,0], indices: [0,1,2],
}

test('samples just outside a solid triangle at absolute elevation, sharing the result', () => {
  const seen: number[][] = []
  const light = meshLight(wall, -16, { exposure(x, y, z) { seen.push([x,y,z]); return .5 } })
  expect(seen).toEqual([[-1, -16 + 1/3, 0]])
  expect([...light]).toEqual([128,128,128])
})

test('samples water walls from inside and handles full corners and fan centers independently', () => {
  const sky = {
    exposure: (x: number) => x < 0 ? 0 : .25,
    waterCorner: (x: number, y: number) => y === 5 ? 1 - x : .5,
  }
  expect([...meshLight(wall, 0, sky, true)]).toEqual([64,64,64])
  const cap = {
    positions: [0,1,0, 1,1,0, .5,.5,.5], normals: [0,1,0, 0,1,0, 0,1,0], indices: [0,1,2],
  }
  expect([...meshLight(cap, 4, sky, true)]).toEqual([255,0,64])
  expect([...meshLight(cap, 4, { exposure: sky.exposure }, true)]).toEqual([64,64,64])
})
