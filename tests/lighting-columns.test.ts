import { expect, test } from 'vitest'
import { lightColumns } from '../src/lighting/columns.js'

test('only include columns a positive light level can reach, in stable row order', () => {
  const lights = [{ cell: [0, 27, 0] as const, power: 2 }]
  const field = { origin: [-4, 0, -4] as const, width: 12, size: 4 }
  expect(lightColumns(lights, field, s => s.power)).toEqual([[0, -1], [-1, 0], [0, 0]])
  expect(lightColumns([...lights, ...lights], field, () => 3)).toEqual([[-1, -1], [0, -1], [-1, 0], [0, 0]])
})

test('clip a rectangular field across partial columns, counting one step of reach at the source', () => {
  const field = { origin: [-1, -10, 2] as const, width: 6, depth: 1, size: 4 }
  const lights = [{ cell: [1, 0, 2] as const }]
  expect(lightColumns(lights, field, () => 1)).toEqual([[0, 0]])
  expect(lightColumns(lights, field, () => 8)).toEqual([[-1, 0], [0, 0], [1, 0]])
  expect(lightColumns(lights, field, () => 0)).toEqual([])
  expect(() => lightColumns(lights, { ...field, width: .5 }, () => 1)).toThrow(RangeError)
  expect(() => lightColumns(lights, field, () => .1)).toThrow(RangeError)
})
