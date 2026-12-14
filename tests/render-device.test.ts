import { afterEach, expect, test, vi } from 'vitest'
import { performanceDevice } from '../examples/render-backend.js'

afterEach(() => vi.unstubAllGlobals())

function graphics() {
  let disconnect!: () => void
  const device = Object.assign(new EventTarget(), {
    destroy: vi.fn(),
    lost: new Promise<void>(resolve => { disconnect = resolve }),
  })
  const requestDevice = vi.fn(() => Promise.resolve(device))
  const requestAdapter = vi.fn(() => Promise.resolve({ requestDevice }))
  vi.stubGlobal('navigator', { gpu: { requestAdapter } })
  return { device, disconnect, requestAdapter, requestDevice, session: new AbortController(), loss: vi.fn() }
}

test('use the high performance adapter and react to a real loss, never to teardown', async () => {
  const { device, requestAdapter, disconnect, session, loss } = graphics()
  expect(await performanceDevice(session.signal, loss)).toBe(device)
  expect(requestAdapter).toHaveBeenCalledWith({ powerPreference: 'high-performance' })
  disconnect()
  await device.lost
  expect(loss).toHaveBeenCalledOnce()
  session.abort()
  expect(device.destroy).toHaveBeenCalledOnce()
  const next = graphics()
  await performanceDevice(next.session.signal, next.loss)
  next.session.abort()
  next.disconnect()
  await next.device.lost
  expect(next.loss).not.toHaveBeenCalled()
})

test('return a late WebGPU device to the browser after switching to WebGL 2', async () => {
  const { device, requestDevice, session, loss } = graphics()
  requestDevice.mockImplementation(() => { session.abort(); return Promise.resolve(device) })
  await expect(performanceDevice(session.signal, loss)).rejects.toThrow()
  expect(device.destroy).toHaveBeenCalledOnce()
  expect(loss).not.toHaveBeenCalled()
})
