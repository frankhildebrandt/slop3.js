import { expect, test } from 'vitest'
import { RenderStartup } from '../src/three/startup.js'

import { PerspectiveCamera, Scene, Texture, type WebGLRenderer } from 'three'

test('upload once across modes and upload again after restoring a context', () => {
  let uploads = 0
  const gl = { initTexture() { uploads++ }, getContext() { return {} } } as unknown as WebGLRenderer
  const startup = new RenderStartup(gl, new Scene(), new PerspectiveCamera())
  const steps = [{ label: 'map', texture: new Texture() }]
  expect(startup.advance('world', steps)).toBe(false)
  expect(startup.advance('world', steps)).toBe(true)
  expect(startup.advance('menu', steps)).toBe(true)
  expect(uploads).toBe(1)
  startup.reset()
  expect(startup.ready('world')).toBe(false)
  startup.advance('world', steps)
  expect(uploads).toBe(2)
})
