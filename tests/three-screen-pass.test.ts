import { expect, test } from 'vitest'
import { HalfFloatType, LinearFilter } from 'three'
import { hdrTarget, screenMaterial, textureSlot } from '../src/three/screen-pass.js'

test('a post effect shares the caller’s texture uniform and renders untone-mapped HDR', () => {
  const source = textureSlot()
  const target = hdrTarget(96, 64)
  const material = screenMaterial('tone', 'void main(){ gl_FragColor = vec4(1.); }', { source })
  expect(target).toMatchObject({ width: 96, height: 64, depthBuffer: false })
  expect(target.texture).toMatchObject({ type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter })
  expect(material).toMatchObject({ name: 'tone', depthTest: false, depthWrite: false, toneMapped: false })
  source.value = target.texture
  expect(material.uniforms.source.value).toBe(target.texture)
  target.dispose()
  material.dispose()
})
