import { expect, test } from 'vitest'
import { RenderPipelines } from '../src/webgpu/render-pipelines.js'

const target = { colorFormat: 'rgba16float', depthFormat: 'depth24plus', sampleCount: 1 } as const

function fixture() {
  const descriptors: GPURenderPipelineDescriptor[] = []
  const device = {
    createRenderPipeline(descriptor: GPURenderPipelineDescriptor) {
      descriptors.push(descriptor)
      return { label: descriptor.label }
    },
  } as unknown as GPUDevice
  const module = {} as GPUShaderModule
  const cache = new RenderPipelines(device, (mode: 'lit' | 'shadow') => ({
    label: mode,
    layout: 'auto',
    vertex: { module, entryPoint: 'vertex' },
    fragment: { module, entryPoint: mode },
    color: { writeMask: mode === 'shadow' ? 0 : 15 },
    depthStencil: { depthWriteEnabled: true, depthCompare: 'less-equal' },
  }))
  return { cache, descriptors }
}

test('reuses a material across passes without sharing its pipeline with the shadow variant', () => {
  const { cache, descriptors } = fixture()
  const lit = cache.get('lit', target)
  expect(cache.get('shadow', target)).not.toBe(lit)
  expect(cache.get('lit', { ...target })).toBe(lit)
  expect(descriptors).toHaveLength(2)
  expect(descriptors[1]).toMatchObject({
    fragment: { entryPoint: 'shadow', targets: [{ format: 'rgba16float', writeMask: 0 }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less-equal' },
    multisample: { count: 1 },
  })
})

test('separates color, depth and MSAA changes even when callers reuse a pass object, then drops cached pipelines', () => {
  const { cache, descriptors } = fixture()
  const pass = { ...target, sampleCount: 1 }
  const first = cache.get('lit', pass)
  pass.sampleCount = 4
  const msaa = cache.get('lit', pass)
  const hdr = cache.get('lit', { ...pass, colorFormat: 'rgba8unorm' })
  const depth = cache.get('lit', { ...pass, depthFormat: 'depth32float' })
  expect(new Set([first, msaa, hdr, depth]).size).toBe(4)
  expect(descriptors[1].multisample?.count).toBe(4)
  expect(cache.get('lit', target)).toBe(first)
  cache.clear()
  expect(cache.get('lit', target)).not.toBe(first)
})

test('rejects a depth-writing variant on a color-only pass instead of silently dropping the depth test', () => {
  const { cache, descriptors } = fixture()
  expect(() => cache.get('lit', { colorFormat: 'rgba8unorm', sampleCount: 1 })).toThrow(/depthFormat/)
  expect(descriptors).toHaveLength(0)
})

function quadCache() {
  const module = {} as GPUShaderModule
  const device = { createRenderPipeline: (state: GPURenderPipelineDescriptor) => state } as unknown as GPUDevice
  return new RenderPipelines(device, () => ({
    layout: 'auto', vertex: { module }, fragment: { module },
  }))
}

test('a color-only pass works without depth state or any WebGPU globals', () => {
  expect(quadCache().get('quad', { colorFormat: 'bgra8unorm', sampleCount: 1 })).toMatchObject({
    fragment: { targets: [{ format: 'bgra8unorm' }] }, depthStencil: undefined,
  })
})

test('rejects invalid sample counts before asking the device to create a pipeline', () => {
  const { cache, descriptors } = fixture()
  for (const sampleCount of [0, -1, 1.5, NaN]) {
    expect(() => cache.get('lit', { ...target, sampleCount })).toThrow(/sampleCount/)
  }
  expect(descriptors).toHaveLength(0)
})

test('keeps a shared depth attachment untouched when a material does not request a depth test', () => {
  expect(quadCache().get('overlay', target)).toMatchObject({
    depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' },
  })
})
