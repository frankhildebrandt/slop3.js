import { expect, test } from 'vitest'
import { stormFlash } from '../src/simulation/lightning.js'

test('match a cloud flash with delayed thunder after a seek and keep sheet flashes silent', () => {
  const values = Array.from({ length: 1600 }, (_, tick) => tick / 20)
  const storm = values.map(time => stormFlash(12, time, () => 1, () => 0))
  const flash = storm.findIndex(value => !!value.flash)
  expect(flash).toBeGreaterThan(0)
  expect(storm[flash].lightningBearing).toBeTypeOf('number')
  expect(storm.findIndex(value => value.thunder !== undefined)).toBeGreaterThan(flash + 10)
  const sheet = values.map(time => stormFlash(12, time, () => 0, () => 1))
  expect(sheet.some(value => value.flash > 0)).toBe(true)
  expect(sheet.every(value => value.thunder === undefined)).toBe(true)
})
