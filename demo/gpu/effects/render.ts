import { GpuStage } from './gpu-stage.js'
import { composition, playback } from './playback.js'
import type { GpuScene } from './scenes.js'

export type { Frame } from './playback.js'

/** Load only the selected composition. Release its attachments whenever it leaves the viewport. */
export async function landscape(device: GPUDevice, context: GPUCanvasContext, scene: GpuScene, signal?: AbortSignal) {
  const { default: program } = await scene.load()
  signal?.throwIfAborted()
  const stage = new GpuStage(device, scene.title)
  try {
    const resize = await composition(program)(stage)
    signal?.throwIfAborted()
    const view = playback(context.canvas, scene, {
      begin: () => context.configure({ device, format: stage.format }),
      prepare: stage.prepare,
      submit: (values, render) => stage.submit(values, render, context.getCurrentTexture().createView()),
      release: () => stage.release(),
      end: () => context.unconfigure(),
      dispose: () => stage.dispose(),
    }, resize)
    return { ...view, destroy: view.dispose }
  } catch (error) {
    stage.dispose()
    throw error
  }
}
