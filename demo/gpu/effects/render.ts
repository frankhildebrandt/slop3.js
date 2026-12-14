import { GpuStage } from './gpu-stage.js'
import { composition, playback } from './playback.js'
import { scenes, type Scene } from './scenes.js'
import { fullscreen, translated } from './translated.js'

export type { Frame } from './playback.js'

async function program(id: string, scene: Scene) {
  if (scene.language === 'glsl') {
    const source = await translated(id)
    return { source, build: (stage: GpuStage) => fullscreen(stage, source) }
  }
  return { source: undefined, build: composition((await scene.load()).default) }
}

/** Load only the selected composition. Release its attachments whenever it leaves the viewport. */
export async function landscape(device: GPUDevice, context: GPUCanvasContext, id: string, signal?: AbortSignal) {
  const scene = scenes[id]
  const { source, build } = await program(id, scene)
  signal?.throwIfAborted()
  const stage = new GpuStage(device, scene.title)
  try {
    const resize = await build(stage)
    signal?.throwIfAborted()
    const view = playback(context.canvas, scene, {
      begin: () => context.configure({ device, format: stage.format }),
      prepare: stage.prepare,
      submit: (values, render) => stage.submit(values, render, context.getCurrentTexture().createView()),
      release: () => stage.release(),
      end: () => context.unconfigure(),
      dispose: () => stage.dispose(),
    }, resize)
    return { ...view, source, destroy: view.dispose }
  } catch (error) {
    stage.dispose()
    throw error
  }
}
