import { expect, test } from 'vitest'
import { curves, grade, present } from '../src/post/webgpu-grading.js'

import { Texture } from 'three/webgpu'
import { float, texture } from 'three/tsl'

test('assemble a linear overlay, film transform and display detail pass', () => {
  const color = texture(new Texture())
  const look = grade(color, color, {
    exposure: 0, contrast: 1, imageLook: 'filmic', whiteBalance: -.1, saturation: 1,
  }, { chromaticAberration: 'on', nightVision: 'off', filmLook: 'nordic', vignette: 'on' }, 1.5, float(1))
  expect(look.isNode).toBe(true)
  expect(present(color, { sharpening: 'strong', filmGrain: 'off' }, float(0), 256, 128).isNode).toBe(true)
  expect(curves.filmic).not.toBe(curves.natural)
})
