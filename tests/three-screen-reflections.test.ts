import { expect, test } from 'vitest'
import { ScreenReflections } from '../src/three/screen-reflections.js'

import { MeshStandardMaterial, ShaderLib, type WebGLRenderer } from 'three'
import { FrameHistory } from '../src/post/frame-history.js'
import { postFrame } from './post-fixture.js'

test('install a single glossy reflection trace with live history uniforms', () => {
  const history = new FrameHistory(postFrame().view)
  const surface = new MeshStandardMaterial()
  const feature = new ScreenReflections(history.uniforms)
  feature.apply(surface)
  feature.apply(surface)
  feature.set(true)
  const shader = { ...ShaderLib.standard, uniforms: { ...ShaderLib.standard.uniforms } }
  surface.onBeforeCompile(shader as Parameters<typeof surface.onBeforeCompile>[0], {} as WebGLRenderer)
  expect(shader.fragmentShader.split('bool mirrorTraced')).toHaveLength(2)
  expect(shader.uniforms.reflectionActive).toBe(history.uniforms.reflectionActive)
  history.dispose()
  surface.dispose()
})
