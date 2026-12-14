import { expect, test, vi } from 'vitest'
import { glProgram } from '../src/webgl/program.js'

function driver(linked = true) {
  const dispose = vi.fn(), block = vi.fn(), image = vi.fn(), sampler = vi.fn(), height = vi.fn()
  const gl = {
    createProgram: () => ({}), createShader: () => ({}), shaderSource() {}, compileShader() {},
    attachShader() {}, linkProgram() {}, deleteShader() {}, deleteProgram: dispose,
    getProgramParameter: () => linked, getAttachedShaders: () => [], getProgramInfoLog: () => '',
    useProgram() {}, getUniformLocation: (_: unknown, name: string) => ({ name }),
    getUniformBlockIndex: () => 2, uniformBlockBinding: block, bindBufferBase() {},
    uniform1i() {}, uniform1f: height, activeTexture() {}, bindTexture: image, bindSampler: sampler,
    getParameter() {}, drawingBufferHeight: 480,
  }
  return { gl: gl as unknown as WebGL2RenderingContext, dispose, block, image, sampler, height }
}

test('keep group-zero bindings, reset stale samplers on unfiltered reads, and update canvas height', () => {
  const { gl, dispose, block, image, sampler, height } = driver()
  const shader = glProgram(gl, {
    vertex: '', fragment: '', blocks: { Frame: 0 }, textures: { surface: [1, 2], depth: [3] },
  })
  expect(block).toHaveBeenCalledWith(shader.program, 2, 0)
  const frame = { buffer: {} }, pixels = { texture: {}, target: 20 }, probe = { sampler: {} }
  expect(() => shader.bind()).toThrow(/uniform/)
  expect(() => shader.bind([frame, pixels])).toThrow(/sampler/)
  expect(() => shader.bind([frame, pixels, probe])).toThrow(/texture/)
  const bind = shader.bind([frame, pixels, probe, { texture: {}, target: 30 }])
  bind()
  expect(image).toHaveBeenCalledWith(20, pixels.texture)
  expect(sampler.mock.calls).toEqual([[0, probe.sampler], [1, null]])
  expect(height).toHaveBeenCalledWith({ name: 'slopHeight' }, 480)
  shader.dispose()
  shader.dispose()
  expect(dispose).toHaveBeenCalledOnce()
  expect(bind).toThrow(/disposed/)
})

test('report a link failure even when a driver provides no logs', () => {
  const { gl, dispose } = driver(false)
  expect(() => glProgram(gl, { vertex: '', fragment: '' })).toThrow(/link/i)
  expect(dispose).toHaveBeenCalledOnce()
})
