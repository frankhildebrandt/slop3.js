import { expect, test } from 'vitest'
import { selectAnchors } from '../src/terrain/anchors.js'

const plot = { minX: -4, minZ: -1, width: 7, depth: 5, spacing: 4 }
type Site = { x: number, z: number, rank: number }
const score = (site: Site) => site.rank

test('select actual sites in row order, keeping the first tie and excluding points beyond a partial cell', () => {
  const first = { x: -1, z: 1, rank: -1 }
  const last = { x: 2, z: 3, rank: 4 }
  const chosen = selectAnchors(plot, (x, z, right, bottom, add) => {
    expect([x, z, right, bottom]).toEqual([-4, -1, 2, 3])
    add(last)
    add({ x: -4, z: -1, rank: -6 })
    add(first)
    add({ x: -2, z: 2, rank: -1 })
    add({ x: 3, z: -1, rank: 99 })
  }, score)
  expect(chosen).toEqual([first, last])
  expect(chosen[0]).toBe(first)
})

test('probe bounded windows until a site wins, clipping both axes at the far corner', () => {
  const calls: number[][] = []
  const chosen = selectAnchors(plot, (x, z, right, bottom, add) => {
    calls.push([x, z, right, bottom])
    if (x >= 0) add({ x, z, rank: 1 })
  }, score, { size: 2, attempts: 2, random: (_, __, pass) => pass === 0 ? .999 : 0 })
  expect(calls).toEqual([
    [-2, 1, -1, 2], [-4, -1, -3, 0], [1, 1, 2, 2],
    [-2, 3, -1, 3], [-4, 3, -3, 3], [1, 3, 2, 3],
  ])
  expect(chosen.map(site => site.z)).toEqual([1, 3])
})

test('reject malformed grids before visiting and avoid sampling outside a patch', () => {
  const fail = () => { throw new Error('unexpected visit') }
  expect(() => selectAnchors({ ...plot, spacing: 2.5 }, fail, score)).toThrow(RangeError)
  expect(() => selectAnchors({ ...plot, depth: 0 }, fail, score)).toThrow(RangeError)
  expect(() => selectAnchors(plot, fail, score, { size: 2, attempts: 2, random: () => 1 })).toThrow(RangeError)
  expect(() => selectAnchors(plot, fail, score, { size: 0, attempts: 1, random: () => 0 })).toThrow(RangeError)
})
