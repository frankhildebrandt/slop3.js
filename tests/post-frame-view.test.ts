import { expect, test } from 'vitest'
import { FrameView, viewDepthShader, reprojectionShader, screenNoiseShader } from '../src/post/frame-view.js'

import { Color, PerspectiveCamera, Texture, Vector3 } from 'three'

test('share a valid previous transform only across continuous frames', () => {
  const view = new FrameView()
  const camera = new PerspectiveCamera()
  const update = (time: number) => view.update(camera, new Texture(), 32, 16,
    { color: new Color(), strength: 1, direction: new Vector3(0, 0, -1) }, time)
  view.temporal = true
  update(1)
  expect(view.sunScreen.toArray()).toEqual([.5, .5, 1])
  expect(view.elapsed).toBe(0)
  update(1.25)
  expect(view.elapsed).toBe(.25)
  expect(view.uniforms.noiseFrame.value).toBe(2)
  expect(view.uniforms.previousValid.value).toBe(1)
  view.reset()
  update(4)
  expect(view.uniforms.previousValid.value).toBe(0)
  expect(reprojectionShader).toContain(viewDepthShader)
  expect(screenNoiseShader).toContain('noiseFrame')
})
