import type { DemoContext } from '../context.js'

/** Own a device per view, including when navigation races adapter or device creation. */
export async function gpu({ canvas, onDispose, signal, frame, request }: DemoContext) {
  const context = canvas.getContext('webgpu')
  const adapter = await navigator.gpu.requestAdapter()
  signal.throwIfAborted()
  if (!adapter || !context) throw new Error('No WebGPU adapter or canvas context available.')
  const device = await adapter.requestDevice()
  if (signal.aborted) device.destroy()
  signal.throwIfAborted()
  onDispose(() => {
    context.unconfigure()
    device.destroy()
  })

  let error: Error | undefined
  function fail(message: string) {
    error = new Error(message)
    request()
  }
  device.addEventListener('uncapturederror', event => fail(event.error.message), { signal })
  device.lost.then(info => fail(info.message || 'WebGPU device lost.'))
  return {
    context, device,
    animate(draw: (dt: number) => void) {
      frame(dt => {
        if (error) throw error
        draw(dt)
      })
    },
  }
}
