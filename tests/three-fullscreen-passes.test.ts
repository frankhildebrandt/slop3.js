import { expect, test, vi } from 'vitest'
import {
  ACESFilmicToneMapping, DepthTexture, HalfFloatType, LinearSRGBColorSpace, NoToneMapping, RenderTarget, SRGBColorSpace, UnsignedByteType,
} from 'three/webgpu'
import type { WebGPURenderer } from 'three/webgpu'
import { vec3, vec4 } from 'three/tsl'
import { FullscreenPasses } from '../src/three/fullscreen-passes.js'

test('alternates two HDR targets, with separate named outputs for history and half-resolution work', () => {
  const passes = new FullscreenPasses(640, 320)
  const first = passes.write(vec3(.5))
  const second = passes.write(first.rgb)
  const history = passes.buffer(320, 160)
  const saved = passes.write(second.rgb, history)
  expect(saved.value).toBe(history.texture)
  expect(saved.value).toMatchObject({ type: HalfFloatType, image: { width: 320, height: 160 } })
  expect(history.depthBuffer).toBe(false)
  expect(first.value).not.toBe(second.value)
  expect(passes.write(saved.rgb).value).toBe(first.value)
  const external = new RenderTarget()
  const material = passes.pass(vec4(.1), external)
  const owned = vi.fn(), borrowed = vi.fn(), released = vi.fn()
  history.addEventListener('dispose', owned)
  external.addEventListener('dispose', borrowed)
  material.addEventListener('dispose', released)
  passes.dispose()
  expect(owned).toHaveBeenCalledOnce()
  expect(released).toHaveBeenCalledOnce()
  expect(borrowed).not.toHaveBeenCalled()
})

function setup() {
  const previous = new RenderTarget()
  const callback = vi.fn()
  let draw: typeof callback | null = callback
  let target: RenderTarget | null = previous
  let face = 3, mip = 1
  const stats = { drawCalls: 6, triangles: 14 }
  const output = vi.fn(() => {
    stats.drawCalls++
    stats.triangles++
    return { target, draw, tone: renderer.toneMapping, space: renderer.outputColorSpace }
  })
  const renderer = {
    info: { render: stats },
    toneMapping: ACESFilmicToneMapping,
    outputColorSpace: SRGBColorSpace,
    getRenderTarget: () => target,
    setRenderTarget(t: RenderTarget | null, side = 0, level = 0) { target = t; face = side; mip = level },
    getActiveCubeFace: () => face,
    getActiveMipmapLevel: () => mip,
    getRenderObjectFunction: () => draw,
    setRenderObjectFunction(fn: typeof draw) { draw = fn },
    render: output,
  } as unknown as WebGPURenderer
  function restored() {
    expect(target).toBe(previous)
    expect([face, mip]).toEqual([3, 1])
    expect(draw).toBe(callback)
    expect(renderer.toneMapping).toBe(ACESFilmicToneMapping)
    expect(renderer.outputColorSpace).toBe(SRGBColorSpace)
    expect(stats).toEqual({ drawCalls: 6, triangles: 14 })
  }
  return { renderer, output, restored }
}

test('draws in order without applying world callbacks or tone mapping twice and restores state even on failure', () => {
  const { renderer, output, restored } = setup()
  const passes = new FullscreenPasses(640, 320)
  const first = passes.buffer()
  const color = passes.write(vec3(.2), first)
  passes.pass(color)
  passes.render(renderer)
  expect(output.mock.results.map(r => r.value.target)).toEqual([first, null])
  expect(output.mock.results[1].value).toEqual({ target: null, draw: null, tone: NoToneMapping, space: LinearSRGBColorSpace })
  restored()
  output.mockImplementationOnce(() => { throw new Error('GPU error') })
  expect(() => passes.render(renderer)).toThrow('GPU error')
  restored()
  passes.dispose()
})

test('resolves multisampled depth to a separate texture sized from the source and keeps the original alive', () => {
  const passes = new FullscreenPasses(640, 320)
  const source = new DepthTexture(240, 120)
  const resolved = passes.resolveDepth(source)
  expect(resolved.value).not.toBe(source)
  expect(resolved.value.image).toMatchObject({ width: 240, height: 120 })
  const release = vi.fn(), borrowed = vi.fn()
  resolved.value.addEventListener('dispose', release)
  source.addEventListener('dispose', borrowed)
  passes.dispose()
  expect(release).toHaveBeenCalledOnce()
  expect(borrowed).not.toHaveBeenCalled()
})

test('rejects invalid canvas and offscreen dimensions before allocating a GPU target', () => {
  expect(() => new FullscreenPasses(0, 720)).toThrow(RangeError)
  expect(() => new FullscreenPasses(640, NaN)).toThrow(RangeError)
  const passes = new FullscreenPasses(640, 320)
  expect(() => passes.buffer(2.5, 200)).toThrow(RangeError)
  expect(() => passes.resolveDepth(new DepthTexture(100, -1))).toThrow(RangeError)
  passes.dispose()
})

test('use unsigned color buffers when HDR attachments are unavailable', () => {
  const chain = new FullscreenPasses(120, 90, { hdr: false })
  expect(chain.write(vec3(.4)).value.type).toBe(UnsignedByteType)
  expect(chain.buffer().texture.type).toBe(UnsignedByteType)
  chain.dispose()
})
