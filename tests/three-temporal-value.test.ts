import { expect, test } from 'vitest'
import type { Mesh, ShaderMaterial, WebGLRenderer, WebGLRenderTarget } from 'three'
import { TemporalValue } from '../src/three/temporal-value.js'

const measurement = 'float measureTarget() { return 3.0; }'

test('a scalar measurement alternates two one-pixel textures without reading pixels', () => {
  const value = new TemporalValue('distance', measurement, {}, 1, 2)
  let target: WebGLRenderTarget | undefined
  const gl = {
    setRenderTarget(output: WebGLRenderTarget) { target = output },
    render() {},
  } as unknown as WebGLRenderer
  value.update(gl, 0)
  const first = value.texture
  expect(first).toMatchObject({ image: { width: 1, height: 1 } })
  expect(target!.texture).toBe(first)
  value.update(gl, .1)
  expect(value.texture).not.toBe(first)
  expect(target!.texture).toBe(value.texture)
  value.update(gl, .2)
  expect(value.texture).toBe(first)
  value.dispose()
})

test('a failed draw leaves the last complete measurement available and restores autoClear', () => {
  const value = new TemporalValue('distance', measurement, {}, 2, 3)
  const gl = { autoClear: false, setRenderTarget() {}, render() {} } as unknown as WebGLRenderer
  value.update(gl, 0)
  const previous = value.texture
  gl.render = () => { throw new Error('draw failed') }
  expect(() => value.update(gl, .1)).toThrow('draw failed')
  expect(gl.autoClear).toBe(false)
  expect(value.texture).toBe(previous)
  value.dispose()
})

test('first draw, pauses, cuts and invalid clock values settle even with very slow adaptation', () => {
  const value = new TemporalValue('meter', measurement, {}, .0001, .0001)
  const steps: number[] = []
  const gl = {
    setRenderTarget() {},
    render(mesh: Mesh) { steps.push((mesh.material as ShaderMaterial).uniforms.elapsed.value) },
  } as unknown as WebGLRenderer
  for (const time of [0, .5, .5, 1.5, 0, NaN, .25, .5]) value.update(gl, time)
  value.reset()
  value.update(gl, .6)
  expect(steps).toEqual([0, .5, 0, 0, 0, 0, 0, .25, 0])
  value.dispose()
})
