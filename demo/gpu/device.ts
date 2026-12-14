import { performanceDevice } from '../../examples/render-backend.js'
import type { DemoContext } from '../context.js'

/** Own a device per view, including when navigation races adapter or device creation. */
export async function gpu({ canvas, onDispose, signal, frame, fail }: DemoContext) {
  const device = await performanceDevice(signal, fail)
  signal.throwIfAborted()
  const context = canvas.getContext('webgpu')
  if (!context) throw new Error('WebGPU canvas context unavailable.')
  onDispose(() => context.unconfigure())
  return { context, device, animate: frame }
}
