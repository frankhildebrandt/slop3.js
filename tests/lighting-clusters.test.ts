import { expect, test } from 'vitest'
import { clusterLights } from '../src/lighting/clusters.js'

test('coarsen in powers of two and keep the highest light with its multiplicity', () => {
  const lights = [[0, 0, 1], [2, 3, 0], [1, 3, 0], [5, 1, 0]].map(([x, y, z]) => ({ cell: [x, y, z] as const }))
  expect(clusterLights(lights, 2)).toEqual([{ source: lights[1], count: 3 }, { source: lights[3], count: 1 }])
  expect(clusterLights(lights, 4).map(entry => entry.source)).toEqual(lights)
})

test('a single slot spans the origin even when lights occupy opposite octants', () => {
  const a = { cell: [-10, 1, -1] as const }, b = { cell: [9, 2, 1] as const }
  expect(clusterLights([a, b], 1)).toEqual([{ source: b, count: 2 }])
  expect(() => clusterLights([a], 1.3)).toThrow(RangeError)
  expect(() => clusterLights([{ cell: [0, Infinity, 0] }], 1)).toThrow(RangeError)
})
