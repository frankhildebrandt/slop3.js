import { expect, test } from 'vitest'
import { RendererSwitch } from '../src/render/backend.js'

test('performance uses WebGPU until its device is lost, then releases it before starting WebGL 2', async () => {
  const events: string[] = []
  let lose!: () => Promise<void>
  const renderer = new RendererSwitch({
    webgpu(signal, fallback) {
      events.push('gpu')
      signal.addEventListener('abort', () => events.push('release'))
      lose = fallback
    },
    webgl2() { events.push('gl') },
  })
  await renderer.select('performance')
  expect(events).toEqual(['gpu'])
  await lose()
  await lose()
  expect(events).toEqual(['gpu', 'release', 'gl'])
  expect(renderer.active).toBe('webgl2')
})

test('fallback skips WebGPU, while unavailable or failed WebGPU startup takes the same path', async () => {
  const attempts: string[] = []
  const renderer = new RendererSwitch({
    async webgpu() { attempts.push('webgpu'); throw new Error('No adapter') },
    webgl2() { attempts.push('webgl2') },
  })
  await renderer.select('fallback')
  expect(attempts).toEqual(['webgl2'])
  await renderer.select('performance')
  expect(attempts).toEqual(['webgl2', 'webgpu', 'webgl2'])
  expect(renderer.active).toBe('webgl2')
})

test('late startup cannot replace a manual selection or revive a disposed renderer', async () => {
  let reject!: (reason: Error) => void
  const starts: string[] = []
  const renderer = new RendererSwitch({
    webgpu: () => new Promise<void>((_, fail) => { reject = fail }),
    webgl2() { starts.push('ready') },
  })
  const old = renderer.select('performance')
  await renderer.select('fallback')
  reject(new Error('Device lost'))
  await old
  expect(starts).toEqual(['ready'])
  expect(renderer.active).toBe('webgl2')
  renderer.dispose()
  expect(renderer.active).toBeUndefined()
})

test('a failed WebGL mount is released and reported to the caller', async () => {
  const signals: AbortSignal[] = []
  const renderer = new RendererSwitch({
    webgpu(signal) { signals.push(signal); throw new Error('No adapter') },
    webgl2(signal) { signals.push(signal); throw new Error('No WebGL 2') },
  })
  await expect(renderer.select('performance')).rejects.toThrow('No WebGL 2')
  expect(signals.map(signal => signal.aborted)).toEqual([true, true])
  expect(renderer.active).toBeUndefined()
})

test('a renderer can request fallback during setup and the caller sees a WebGL failure', async () => {
  const renderer = new RendererSwitch({
    webgpu: (_, fallback) => fallback(new Error('Device lost during setup')),
    webgl2() { throw new Error('No WebGL 2') },
  })
  await expect(renderer.select('performance')).rejects.toThrow('No WebGL 2')
  expect(renderer.active).toBeUndefined()
})
