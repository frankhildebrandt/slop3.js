import { RendererSwitch } from 'slop3.js/render/backend'

/** Share one device with every canvas in the session. Ignore losses caused by an intentional switch. */
export async function performanceDevice(signal: AbortSignal, failed: (reason: unknown) => void) {
  signal.throwIfAborted()
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' })
  signal.throwIfAborted()
  if (!adapter) throw new Error('WebGPU adapter unavailable.')
  const device = await adapter.requestDevice()
  if (signal.aborted) device.destroy()
  signal.throwIfAborted()
  signal.addEventListener('abort', () => device.destroy())
  device.addEventListener('uncapturederror', event => failed(event.error), { signal })
  device.lost.then(info => { if (!signal.aborted) failed(info) })
  return device
}

interface Views {
  webgpu(canvas: HTMLCanvasElement, device: GPUDevice, signal: AbortSignal): void | Promise<void>
  webgl2(canvas: HTMLCanvasElement, signal: AbortSignal, reason?: unknown): void | Promise<void>
  failed(reason: unknown): void
}

/** Await renderer.select('performance') or renderer.select('fallback'). Dispose on exit. */
export function graphics(host: HTMLElement, views: Views) {
  function surface(signal: AbortSignal) {
    const canvas = document.createElement('canvas')
    host.replaceChildren(canvas)
    signal.addEventListener('abort', () => canvas.remove())
    return canvas
  }
  return new RendererSwitch({
    async webgpu(signal, fallback) {
      const device = await performanceDevice(signal, error => fallback(error).catch(views.failed))
      signal.throwIfAborted()
      await views.webgpu(surface(signal), device, signal)
    },
    webgl2(signal, reason) {
      return views.webgl2(surface(signal), signal, reason)
    },
  })
}
