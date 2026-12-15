import { expect, test } from 'vitest'
import { BorderStrips } from '../src/terrain/border-strips.js'

test('partition a rectangular border around the extents of the loaded tiles', () => {
  const strips = new BorderStrips(2)
  strips.fit([{ x: -2, z: -1 }, { x: 1, z: 0 }], p => p)
  expect(strips.layout(0, 0, 5)).toEqual([
    { x: -3.5, z: 0, width: 3, depth: 10 },
    { x: 4, z: 0, width: 2, depth: 10 },
    { x: .5, z: -3, width: 5, depth: 4 },
    { x: .5, z: 3.5, width: 5, depth: 3 },
  ])
  const hidden = strips.layout(-.1, .9, 1, false)
  expect(hidden[0]).toEqual({ x: -1, z: 0, width: 2, depth: 2 })
  expect(hidden.slice(1)).toEqual([undefined, undefined, undefined])
  expect(strips.layout(0, 0, 1).every(s => !s)).toBe(true)
})

test('clip fully remote tiles, remove old bounds and preserve empty slots', () => {
  const strips = new BorderStrips(16)
  strips.fit([{ x: -32, z: -48 }], p => p)
  const full = { x: 0, z: 0, width: 8, depth: 8 }
  expect(strips.layout(0, 0, 4)).toEqual([undefined, full, undefined, undefined])
  strips.fit([], () => ({ x: 0, z: 0 }))
  expect(strips.layout(0, 0, 4)).toEqual([full, undefined, undefined, undefined])
  expect(() => new BorderStrips(0)).toThrow(RangeError)
  expect(() => strips.layout(0, 0, -1)).toThrow(RangeError)
})
