import { expect, test } from 'vitest'
import { hull } from '../demo/gpu/effects/aether/hull.js'
import { phoenix } from '../demo/gpu/effects/firebird/plumage.js'
import { panel } from '../demo/gpu/effects/filigree/panel.js'
import { stag } from '../demo/gpu/effects/sunstag/sculpt.js'

test('each scene uploads complete triangles with finite positions and one material per face', () => {
  for (const data of [panel(), stag(), hull(), phoenix()]) {
    expect(data.length % 12).toBe(0)
    expect(data.every(Number.isFinite)).toBe(true)
    for (let i = 0; i < data.length; i += 12) {
      if (data[i + 3] !== data[i + 7] || data[i + 3] !== data[i + 11]) throw new Error('Mixed face data')
    }
  }
})

test('a solid liner shines through the cut metal, including the center of each star', () => {
  const data = panel()
  const areas = [0, 0]
  for (let i = 0; i < data.length; i += 12) {
    const [x, y, , kind, bx, by, , , cx, cy] = data.slice(i, i + 12)
    if (kind > 1) continue
    areas[kind] += Math.abs((bx-x)*(cy-y)-(by-y)*(cx-x)) / 2
    if (kind === 1 && Math.abs((x+bx+cx)/3) < .26 && Math.abs((y+by+cy)/3) < .26) {
      throw new Error('Blocked center')
    }
  }
  expect(areas[0]).toBeCloseTo(12)
  expect(areas[1]).toBeGreaterThan(4)
  expect(areas[1]).toBeLessThan(10)
})
