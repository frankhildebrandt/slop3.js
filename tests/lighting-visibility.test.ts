import { expect, test } from 'vitest'
import { LightProbes } from '../src/lighting/visibility.js'

test('light spills around a corner only if a visible air cell lies within its step budget', () => {
  const open = (x: number, y: number, z: number) => y === 0 && (x === 0 && z === 1 || x === 1 && z === 1)
  const probes = new LightProbes(open, ([x]) => x > 1, { cellsPerLight: 8, probes: 12 })
  expect(probes.near([0, 0, 0], 1)).toBe(false)
  expect(probes.near([0, 0, 0], 2)).toBe(true)
  expect(probes.near([-1, 0, 0], 5)).toBe(false)
})

test('two nearby emitters share probes, including misses, for a single view', () => {
  let rays = 0
  const probe = new LightProbes(() => true, () => { rays++; return false }, { cellsPerLight: 1, probes: 8 })
  expect(probe.near([1, 0, 0], 10)).toBe(false)
  expect(rays).toBe(6)
  probe.near([1, 0, 0], 10)
  expect(rays).toBe(6)
  probe.near([5, 0, 0], 10)
  probe.near([8, 0, 0], 10)
  expect(rays).toBe(8)
})

test('limits and emitter coordinates are whole cells', () => {
  const open = () => true
  expect(() => new LightProbes(open, open, { cellsPerLight: 1.5, probes: 4 })).toThrow(RangeError)
  const probes = new LightProbes(open, open, { cellsPerLight: 1, probes: 0 })
  expect(probes.near([2, 3, 0], 4)).toBe(false)
  expect(() => probes.near([2, .1, 0], 1)).toThrow(RangeError)
})
