import { expect, test } from 'vitest'
import { renderFloat, renderVector, dataTexture } from '../src/three/render-uniforms.js'

import { Texture, Vector2 } from 'three/webgpu'
import { renderGroup } from 'three/tsl'

test('read replacement values when packing a render group and leave UVs explicit', () => {
  let phase = .2, size = new Vector2(3, 5)
  const value = renderFloat(() => phase)
  const extent = renderVector(() => size)
  phase = .4
  size = new Vector2(8, 2)
  expect(value.value).toBe(.4)
  expect(value.groupNode).toBe(renderGroup)
  expect(extent.value).toBe(size)
  expect(dataTexture(new Texture()).uvNode).toBeTruthy()
})
