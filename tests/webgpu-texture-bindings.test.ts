import { afterEach, expect, test, vi } from 'vitest'
import { TextureBindings } from '../src/webgpu/texture-bindings.js'

function fixture() {
  vi.stubGlobal('GPUShaderStage', { VERTEX: 1, FRAGMENT: 2 })
  const createBindGroupLayout = vi.fn((layout: GPUBindGroupLayoutDescriptor) => layout)
  const createBindGroup = vi.fn((group: GPUBindGroupDescriptor) => group)
  const device = { limits: { maxBindGroups: 4 }, createBindGroupLayout, createBindGroup } as unknown as GPUDevice
  return { device, createBindGroupLayout, createBindGroup }
}

function texture() {
  return { createView: vi.fn(() => ({})), destroy: vi.fn() } as unknown as GPUTexture
}

afterEach(() => vi.unstubAllGlobals())

test('one declaration links WGSL, the pipeline layout and named resources in any input order', () => {
  const { device, createBindGroupLayout, createBindGroup } = fixture()
  const uniform = {} as GPUBuffer
  const group = new TextureBindings(device, { group: 2, uniform, bindings: {
    compare: 'comparison', color: '2d', shadow: 'depth', sky: 'cube', grid: '3d', ids: 'unfilterable-float',
  } })
  expect(group.wgsl.split('\n')).toEqual([
    '@group(2) @binding(1) var compare: sampler_comparison;',
    '@group(2) @binding(2) var color: texture_2d<f32>;',
    '@group(2) @binding(3) var shadow: texture_depth_2d;',
    '@group(2) @binding(4) var sky: texture_cube<f32>;',
    '@group(2) @binding(5) var grid: texture_3d<f32>;',
    '@group(2) @binding(6) var ids: texture_2d<f32>;',
  ])
  expect(createBindGroupLayout.mock.calls[0][0].entries).toEqual([
    { binding: 0, visibility: 3, buffer: {} },
    { binding: 1, visibility: 2, sampler: { type: 'comparison' } },
    ...['2d', '2d', 'cube', '3d', '2d'].map((viewDimension, i) => ({
      binding: i + 2, visibility: 2,
      texture: { viewDimension, sampleType: ['float', 'depth', 'float', 'float', 'unfilterable-float'][i] },
    })),
  ])
  const compare = {} as GPUSampler, shadow = texture(), sky = texture(), grid = texture()
  group.get({ grid, sky, shadow, ids: texture(), color: texture(), compare })
  expect(shadow.createView).toHaveBeenCalledExactlyOnceWith({ dimension: '2d', aspect: 'depth-only' })
  expect(sky.createView).toHaveBeenCalledExactlyOnceWith({ dimension: 'cube', aspect: 'all' })
  expect(grid.createView).toHaveBeenCalledExactlyOnceWith({ dimension: '3d', aspect: 'all' })
  const [descriptor] = createBindGroup.mock.calls[0]
  expect(descriptor.layout).toBe(group.layout)
  expect(Array.from(descriptor.entries).slice(0, 2)).toEqual([
    { binding: 0, resource: { buffer: uniform } }, { binding: 1, resource: compare },
  ])
})

test('changing a sampler or one texture keeps all unchanged views, even after in-place updates', () => {
  const { device, createBindGroup } = fixture()
  const groups = new TextureBindings(device, { bindings: { image: '2d', detail: '2d', filterMap: 'sampler' } })
  const resources = { image: texture(), detail: texture(), filterMap: {} as GPUSampler }
  expect(groups.wgsl).toContain('@group(0) @binding(0) var image: texture_2d<f32>;')
  const first = groups.get(resources)
  expect(groups.get({ ...resources })).toBe(first)
  resources.detail = texture()
  const second = groups.get(resources)
  expect(second).not.toBe(first)
  resources.filterMap = {} as GPUSampler
  const third = groups.get(resources)
  expect(third).not.toBe(second)
  expect(groups.get(resources)).toBe(third)
  expect(resources.image.createView).toHaveBeenCalledOnce()
  expect(resources.detail.createView).toHaveBeenCalledOnce()
  expect(createBindGroup).toHaveBeenCalledTimes(3)
  groups.clear()
  expect(groups.get(resources)).not.toBe(third)
  expect(resources.image.createView).toHaveBeenCalledTimes(2)
  expect(resources.image.destroy).not.toHaveBeenCalled()
})

test('a failed replacement leaves the last complete group intact', () => {
  const { device, createBindGroup } = fixture()
  const groups = new TextureBindings(device, { bindings: { color: '2d' } })
  const before = { color: texture() }, after = { color: texture() }
  const first = groups.get(before)
  // @ts-expect-error Missing a required named input.
  expect(() => groups.get({})).toThrow(/color/)
  createBindGroup.mockImplementationOnce(() => { throw new Error('interrupted') })
  expect(() => groups.get(after)).toThrow('interrupted')
  expect(groups.get(before)).toBe(first)
  expect(groups.get(after)).not.toBe(first)
})

test('invalid descriptions fail before GPU allocation', () => {
  const { device, createBindGroupLayout } = fixture()
  for (const group of [-1, 1.5, 4]) {
    expect(() => new TextureBindings(device, { group, bindings: { image: '2d' } })).toThrow(RangeError)
  }
  expect(() => new TextureBindings(device, { bindings: {} })).toThrow(RangeError)
  expect(() => new TextureBindings(device, { bindings: { 'bad;': 'depth' } })).toThrow(RangeError)
  // @ts-expect-error Unsupported kinds must not silently bind a 2D texture.
  expect(() => new TextureBindings(device, { bindings: { image: '4d' } })).toThrow(RangeError)
  expect(createBindGroupLayout).not.toHaveBeenCalled()
})
