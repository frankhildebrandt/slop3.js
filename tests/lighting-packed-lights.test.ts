import { expect, test } from 'vitest'
import { PackedLights } from '../src/lighting/packed-lights.js'

const red = { visible: true, position: { x: .2, y: -1, z: 0 }, distance: 8, decay: 1.5,
  color: { r: 1, g: 0, b: 0 }, intensity: Math.PI }
const torch = { x: 2, y: 3, z: 4, w: 1 }

test('skips hidden slots but preserves their weight indices, appending carried lights after the last lamp', () => {
  const pack = new PackedLights(1, 1)
  expect(pack.update([{ ...red, visible: false }, red, red], [0, .5, 1], [torch])).toBe(true)
  expect([...pack.data]).toEqual([Math.fround(.2), -1, 0, 8, 1, 0, 0, .5, 2, 3, 4, 1])
  expect(pack).toMatchObject({ count: 1, decay: 1.5, carried: 1 })
  expect(pack.update([red], [.5], [torch])).toBe(false)
  expect(pack.update([], [], [torch])).toBe(true)
  expect([...pack.data.slice(0, 4)]).toEqual([2, 3, 4, 1])
})

test('counts update even when no buffer publication is needed', () => {
  const pack = new PackedLights(1, 1)
  expect(pack.update([], [])).toBe(false)
  expect(pack.update([red], [1])).toBe(true)
  expect(pack.update([red], [.25])).toBe(true)
  expect(pack.update([], [])).toBe(false)
  expect(pack.count).toBe(0)
  expect(pack.update([red], [.25], [torch], 0)).toBe(false)
  expect(pack.count).toBe(1)
  expect(() => pack.update([], [], [torch, torch])).toThrow(RangeError)
})
