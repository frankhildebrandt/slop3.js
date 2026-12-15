import { expect, test } from 'vitest'
import { woodland } from '../demo/gpu/effects/cypress/model.js'

test('samples lit ground, shelter and the tree line into independent channels', () => {
  const { texels, width, rows } = woodland()
  expect(texels).toHaveLength(width ** 2 * 4)
  for (let c = 0; c < 4; c++) {
    const channel = texels.slice(0, width * rows * 4).filter((_, i) => i % 4 === c)
    expect(Math.max(...channel)).toBeGreaterThan(Math.min(...channel))
    expect(channel.every(v => Number.isFinite(v) && v >= 0 && v <= 1)).toBe(true)
  }
})
