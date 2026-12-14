import { expect, test } from 'vitest'
import { cliffs, span } from '../demo/gpu/effects/ravine/cliffs.js'
import { survey, extent } from '../demo/gpu/effects/sonar/survey.js'
import { island } from '../demo/gpu/effects/sakura/island.js'

test('the adaptive island exposes a shoreline, dark rock and snow channels on the summit', () => {
  const { pixels, size, vertices } = island()
  expect(pixels.length).toBe(size * size * 4)
  expect(vertices).toBeLessThanOrEqual(size * size)
  expect(vertices % 3).toBe(0)
  let shore = 0, summit = 0, crust = 0
  for (let i = 0; i < vertices * 4; i += 4) {
    const y = pixels[i + 1], snow = pixels[i + 3]
    if (y === 0) shore++
    if (y > .45 && snow > .8) summit++
    if (y > .1 && snow < .05) crust++
  }
  expect(Math.min(shore, summit, crust)).toBeGreaterThan(0)
})

test('the falls use one contiguous skirt from the blended foothills to the lake', () => {
  const base = cliffs(0, 0)
  const high = cliffs(1, 0)
  const both = cliffs(1, 1)
  expect(base.length).toBe((span + 1) * 4)
  for (let i = 0; i < base.length; i += 4) {
    expect(high[i]).toBeGreaterThanOrEqual(base[i])
    expect(both[i]).toBe(high[i])
    expect(both[i+1]).toBeGreaterThanOrEqual(high[i+1])
    expect(both[i+2]).toBeGreaterThan(0)
    expect(both[i+3]).toBe(0)
  }
  expect(both.some((v, i) => i%4 === 0 && v !== base[i])).toBe(true)
  expect(both.some((v, i) => i%4 === 1 && v !== high[i])).toBe(true)
})

test('scrubbing the survey clears retired detail and restores the exact same transition ring', () => {
  const scan = survey()
  const base = scan(9, 18, 7)!.slice()
  expect(scan(9, 18, 7)).toBeUndefined()
  const other = scan(41, 35, 16)!
  expect(other).toHaveLength(extent * extent * 4)
  const channel = (a: Float32Array, index: number) => a.filter((_, i) => i % 4 === index)
  expect(channel(other, 0)).toEqual(channel(base, 0))
  expect(channel(other, 1).filter(Boolean).length).toBeGreaterThan(channel(base, 1).filter(Boolean).length)
  expect(channel(other, 2).some(Boolean)).toBe(true)
  expect(scan(9, 18, 7)).toEqual(base)
})
