import { expect, test } from 'vitest'
import { findPath, wanderPath } from '../src/navigation/walk.js'

test('a walker cannot cut a blocked corner or leave the roaming limit', () => {
  const start: [number, number, number] = [.5, 0, .5]
  const area = { center: start, radius: 1 }
  const stands = (x: number, z: number) => (x === 1 && z === 0 || x === 0 && z === 1) ? undefined : 0
  expect(findPath(stands, start, [1.5, 0, 1.5], area)).toBeUndefined()
  expect(findPath(() => 0, start, [1.5, 0, 1.5], area)).toEqual([[1.5, 0, 1.5]])
  expect(wanderPath(() => 0, start, area, 0, 1.4)).toEqual([[1.5, 0, 1.5]])
  expect(wanderPath(() => 0, start, area, .25, 2)).toBeUndefined()
})
