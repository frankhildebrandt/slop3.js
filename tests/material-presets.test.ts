import { expect, test } from 'vitest'
import * as presets from '../src/materials/presets.js'
import type { Sample } from '../src/materials/surface.js'

function channels(sample: Sample) {
  const { color, height, roughness, alpha = 1, metalness = 0, occlusion = 1, emission = 0, emissionTint = color } = sample
  return [...color.map(c => c / 255), height, roughness, alpha, metalness, occlusion, emission,
    ...emissionTint.map(c => c / 255)]
}

function close(a: Sample, b: Sample) {
  const other = channels(b)
  channels(a).forEach((value, i) => expect(value).toBeCloseTo(other[i], 5))
}

for (const [name, make] of Object.entries(presets)) {
  test(name + ' repeats seamlessly across both axes and negative coordinates', () => {
    const sample = make({ seed: 31, scale: 3 })
    const d = 1e-10
    for (const p of [-.73, 0, .29, .91]) {
      close(sample(p, d, 0), sample(p, 1 - d, 1))
      close(sample(d, p, 0), sample(1 - d, p, 1))
      close(sample(p, p, 0), sample(p - 1 / 3, p + 2 / 3, 1))
    }
  })

  test(name + ' varies color and relief while keeping all PBR channels in range', () => {
    const sample = make(), alternate = make({ seed: -6 })
    const colors = new Set<number>(), heights = new Set<number>()
    let varied = false
    for (let i = 0; i < 256; i++) {
      const u = (i % 16 + .5) / 16, v = (Math.floor(i / 16) + .5) / 16
      const point = sample(u, v, i)
      colors.add(Math.round(point.color[0]))
      heights.add(Math.round(point.height * 255))
      if (!channels(point).every(c => c >= 0 && c <= 1)) throw new Error('Invalid sample at ' + [u, v])
      varied ||= alternate(u, v, i).height !== point.height
    }
    expect(varied).toBe(true)
    expect(colors.size).toBeGreaterThan(4)
    expect(heights.size).toBeGreaterThan(2)
    expect(sample(.3, .7, 0)).toEqual(make()(.3, .7, 1))
  })
}

test('the oxide, molten cracks and water drive distinct PBR channels', () => {
  const copper = presets.copper(), lava = presets.lava()
  const values = Array.from({ length: 256 }, (_, i) => i / 256)
  const metal = values.map(u => copper(u, .5, 0).metalness)
  expect(metal).toContain(0)
  expect(metal).toContain(1)
  const hot = values.map(u => lava(u, .5, 0)).find(p => p.emission! > .5)!
  expect(hot.emissionTint![0]).toBeGreaterThan(hot.emissionTint![2])
  expect(presets.water()(.1, .9, 0).alpha).toBeLessThan(1)
})

test('palette endpoints can be customized independently from the relief', () => {
  const color = [3, 5, 7] as const
  const grain = presets.oak({ dark: color, light: color })
  expect(grain(.1, .2, 0)).toEqual({ ...presets.oak()(.1, .2, 0), color })
  expect(() => presets.sand({ scale: 1.5 })).toThrow(RangeError)
  expect(() => presets.sand({ scale: 0 })).toThrow(RangeError)
  expect(() => presets.sand({ seed: NaN })).toThrow(RangeError)
})
