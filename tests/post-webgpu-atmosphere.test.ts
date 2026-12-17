import { expect, test } from 'vitest'
import { ScreenLight } from '../src/post/webgpu-atmosphere.js'

import { Color, DepthTexture, Matrix4, PerspectiveCamera, Texture, Vector3 } from 'three/webgpu'
import { texture } from 'three/tsl'

test('compose screen reflections and shafts, with optional live shadows', () => {
  const view = texture(new Texture()), depth = texture(new DepthTexture(8, 8))
  const lit = new ScreenLight({ volumetricLight: 'dense', screenReflections: 'on' })
  const off = new ScreenLight({ volumetricLight: 'off', screenReflections: 'off' })
  const camera = new PerspectiveCamera()
  const rgb = view.rgb
  const sun = { direction: new Vector3(1, 0, 0), color: new Color(), strength: 1 }
  const shadow = { map: new DepthTexture(8, 8), matrix: new Matrix4() }
  lit.update(camera, { sun, shadow, mist: .7, wetness: .8 })
  expect(off.apply(view, depth, rgb)).toBe(rgb)
  expect(lit.apply(view, depth, rgb)).not.toBe(rgb)
  lit.update(camera, { sun, shadow: null, mist: 0, wetness: 0 })
  expect(lit.apply(view, depth, rgb).isNode).toBe(true)
  lit.dispose()
  off.dispose()
})
