import { expect, test } from 'vitest'
import type { WebGPURenderer } from 'three/webgpu'
import { activeDevice } from '../src/three/native-pass.js'

test('prefer the active canvas and accept an initialized backend without getConfiguration', () => {
  const device = {}
  const renderer = { backend: { device } } as unknown as WebGPURenderer
  const canvas = { getContext: () => ({}) } as unknown as HTMLCanvasElement
  expect(activeDevice(renderer, canvas)).toBe(device)
  const other = { getContext: () => ({ getConfiguration: () => ({ device: 42 }) }) } as unknown as HTMLCanvasElement
  expect(activeDevice(renderer, other)).toBe(42)
  expect(() => activeDevice({ backend: {} } as WebGPURenderer, canvas)).toThrow('device')
})
