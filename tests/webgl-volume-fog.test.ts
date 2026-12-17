import { expect, test } from 'vitest'
import { volumeFogShader, materialVolumeSun, standaloneVolumeSun } from '../src/webgl/volume-fog.js'

test('compile density for a signed water level with a bounded step loop and PCF fallback', () => {
  const shader = volumeFogShader(128, 24, -4.25, 300)
  expect(shader).toContain('-4.250')
  expect(shader).toContain('floorY >= 300.0')
  expect(materialVolumeSun).toContain(standaloneVolumeSun)
  expect(() => volumeFogShader(0, 3.5, 0, 64)).toThrow(RangeError)
})
