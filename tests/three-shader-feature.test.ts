import { expect, test } from 'vitest'
import { MeshBasicMaterial } from 'three'
import type { WebGLProgramParametersWithUniforms, WebGLRenderer } from 'three'
import { patchChunk, ShaderFeature } from '../src/three/shader-feature.js'

class Tint extends ShaderFeature {
  protected patch(shader: WebGLProgramParametersWithUniforms) {
    shader.fragmentShader = patchChunk(shader.fragmentShader, [['base', 'tinted']])
  }
}

function compile(material: MeshBasicMaterial) {
  const shader = { fragmentShader: 'base' } as WebGLProgramParametersWithUniforms
  material.onBeforeCompile(shader, {} as WebGLRenderer)
  return shader.fragmentShader
}

test('switching a feature updates every variant and keeps earlier material patches', () => {
  const tint = new Tint('tint')
  const a = new MeshBasicMaterial(), b = new MeshBasicMaterial()
  a.onBeforeCompile = shader => { shader.fragmentShader += ' light' }
  tint.apply(a)
  tint.apply(b)
  const off = a.customProgramCacheKey()
  expect(compile(a)).toBe('base light')
  expect(b.customProgramCacheKey()).not.toBe(off)
  const version = a.version
  tint.set(true)
  expect(a.customProgramCacheKey()).not.toBe(off)
  expect(compile(a)).toBe('tinted light')
  expect(compile(b)).toBe('tinted')
  tint.set(true)
  expect(a.version).toBe(version + 1)
  tint.set(false)
  expect(a.customProgramCacheKey()).toBe(off)
  expect(compile(b)).toBe('base')
})

test('reapplying a feature is safe and disposed materials stop receiving updates', () => {
  const tint = new Tint('tint')
  const material = new MeshBasicMaterial()
  tint.set(true)
  tint.apply(material)
  tint.apply(material)
  expect(compile(material)).toBe('tinted')
  material.dispose()
  const version = material.version
  tint.set(false)
  expect(material.version).toBe(version)
  tint.apply(material)
  tint.set(true)
  expect(compile(material)).toBe('tinted')
  expect(material.version).toBeGreaterThan(version)
})

test('guard the point light loop exactly once and keep spot lights intact', async () => {
  const { ShaderChunk } = await import('three')
  const { skipDarkPointLights } = await import('../src/three/shader-feature.js')
  const initial = ShaderChunk.lights_fragment_begin
  try {
    skipDarkPointLights()
    skipDarkPointLights()
    const result = ShaderChunk.lights_fragment_begin
    expect(result.split('if ( directLight.visible ) RE_Direct(')).toHaveLength(2)
    expect(result.replace('if ( directLight.visible ) RE_Direct(', 'RE_Direct(')).toBe(initial)
    ShaderChunk.lights_fragment_begin = 'no point loop'
    expect(() => skipDarkPointLights()).toThrow(/light/)
  } finally { ShaderChunk.lights_fragment_begin = initial }
})
