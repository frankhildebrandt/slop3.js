import { expect, test } from 'vitest'
import { selectLights } from '../src/lighting/budget.js'

test('offer one place to each region before filling gaps, keeping input order among neighbours', () => {
  const lights = [-1, -2, 0, 1, 16, -3, 22].map(x => ({ cell: [x, 0, 0] as const }))
  const checked: number[] = []
  const selected = selectLights(lights, 4, { spacing: 12, eligible: ({ cell }) => {
    checked.push(cell[0])
    return cell[0] !== 0
  } })
  expect(selected.map(p => p.cell[0])).toEqual([-1, 1, 16, -2])
  expect(checked).toEqual([-1, 0, 1, 16, -2])
})

test('an empty budget costs no probes and zero spacing selects strictly in rank order', () => {
  const lights = [0, 1, 20].map(x => ({ cell: [x, 4, 0] as const }))
  let calls = 0
  const eligible = () => { calls++; return true }
  expect(selectLights(lights, 0, { spacing: 8, eligible })).toEqual([])
  expect(calls).toBe(0)
  expect(selectLights(lights, 2, { eligible })).toEqual(lights.slice(0, 2))
  expect(calls).toBe(2)
  expect(selectLights(lights, 9)).toEqual(lights)
  expect(() => selectLights(lights, .5)).toThrow(RangeError)
  expect(() => selectLights(lights, 1, { spacing: NaN })).toThrow(RangeError)
})
