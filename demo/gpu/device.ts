import type { DemoContext } from '../context.js'

/** Own a device per view, including when navigation races adapter or device creation. */
export async function gpu({ canvas, onDispose, signal, frame }: DemoContext) {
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
  device.addEventListener('uncapturederror', event => { error = new Error(event.error.message) }, { signal })
  device.lost.then(info => { error = new Error(info.message || 'WebGPU device lost.') })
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
