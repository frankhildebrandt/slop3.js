import { expect, test } from 'vitest'
import { paintCreases, withHairSheen } from '../src/three/surface-paint.js'

import { ShaderLib, type WebGLProgramParametersWithUniforms } from 'three'

test('handle mapped strand swatches and creases on the actual standard shader', () => {
  const shader = { ...ShaderLib.standard, uniforms: {} } as WebGLProgramParametersWithUniforms
  paintCreases(shader, 4, 0x806040)
  expect(shader.uniforms.paintStrength.value).toBe(4)
  expect(shader.vertexShader).toContain('vPaintCavity = paintCavity;')
  expect(shader.fragmentShader).toContain('s3CavityPaint(vPaintCavity')
  const hair = withHairSheen(shader.fragmentShader, 'vMapUv.y < 0.3', .73)
  expect(hair).toContain('s3CavityPaint(vPaintCavity')
  expect(hair).toContain('if (vMapUv.y < 0.3)')
  expect(hair).toContain('directSpecular += sheen * 0.73')
  expect(ShaderLib.standard.vertexShader).not.toContain('paintCavity')
})
