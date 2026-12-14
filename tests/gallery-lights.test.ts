import { expect, test } from 'vitest'
import { garden } from '../demo/gpu/effects/mooncap/garden.js'
import { district, width } from '../demo/gpu/effects/neonport/blocks.js'
import { vault } from '../demo/gpu/effects/orrery/maze.js'

function channel(data: Float32Array, component: number) {
  return data.filter((_, i) => i % 4 === component)
}

test('seeking through the vault always reconstructs the same light, including after shortening the flood', () => {
  const sample = vault()
  const near = sample(5, 0).slice()
  const far = sample(13, 5).slice()
  expect(channel(far, 1).filter(Boolean).length).toBeGreaterThan(channel(near, 1).filter(Boolean).length)
  expect(channel(far, 2)).toEqual(channel(near, 2))
  expect(channel(far, 3).some(Boolean)).toBe(true)
  expect(channel(near, 3).some(Boolean)).toBe(false)
  expect(sample(5, 0)).toEqual(near)
})

test('a smaller pool budget never moves or deactivates a swarm', () => {
  const sample = garden()
  const all = sample(.83, 16).slice()
  const limited = sample(.83, 5)
  expect(channel(limited, 3).filter(v => v < 0)).toHaveLength(5)
  expect(all.map(Math.abs)).toEqual(limited.map(Math.abs))
  expect(channel(sample(0, 16), 3).some(Boolean)).toBe(false)
  expect(sample(.83, 16)).toEqual(all)
})

test('a passing train clears old columns and only changes the affected buildings', () => {
  const sample = district()
  const first = sample(12, 2, 40)!.slice()
  expect(sample(12, 2, 40)).toBeUndefined()
  const moved = sample(32, 2, 40)!
  expect(moved[4 * 12 + 1]).toBe(0)
  expect(moved[4 * 32 + 1]).toBe(1)
  expect(moved[4 * (32 + width) + 1]).toBeLessThan(1)
  expect(channel(first, 3)).toEqual(channel(moved, 3))
  expect(channel(sample(32, 1, 0)!, 3).some(Boolean)).toBe(false)
  expect(sample(12, 2, 40)).toEqual(first)
})
