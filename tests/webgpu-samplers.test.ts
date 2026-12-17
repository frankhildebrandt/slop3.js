import { expect, test } from 'vitest'
import { LinearSamplers } from '../src/webgpu/samplers.js'

test('share equal filters on one device and separate wrapping, shadow and anisotropic variants', () => {
  const calls: GPUSamplerDescriptor[] = []
  const device = { createSampler(descriptor: GPUSamplerDescriptor) { calls.push(descriptor); return {} } }
  const filters = new LinearSamplers(device as unknown as GPUDevice)
  const clamped = filters.get()
  expect(filters.get({ anisotropy: 1 })).toBe(clamped)
  expect(filters.get({ repeat: true })).not.toBe(clamped)
  expect(filters.get({ compare: 'less-equal' })).not.toBe(clamped)
  expect(filters.get({ anisotropy: 4 })).not.toBe(clamped)
  expect(calls).toHaveLength(4)
  expect(calls[1]).toMatchObject({ addressModeU: 'repeat', addressModeV: 'repeat', mipmapFilter: 'linear' })
  expect(() => filters.get({ anisotropy: 0 })).toThrow(RangeError)
  filters.clear()
  expect(filters.get()).not.toBe(clamped)
})
