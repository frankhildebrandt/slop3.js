import type { GpuStage } from './gpu-stage.js'
import type { ScreenProgram } from './scenes.js'
import type { Resize } from './stage.js'

const programs = import.meta.glob<ScreenProgram>('../../.wgsl/*.json', { import: 'default' })

export async function translated(id: string) {
  const load = programs['../../.wgsl/' + id + '.json']
  if (!load) throw new Error('Missing WebGPU shaders for ' + id + '. Run npm run shaders.')
  return load()
}

type Layer = (pass: GPURenderPassEncoder) => void

/** Recreate the previous time sample even when paused or seeking. Both draws share one pipeline. */
function history(stage: GpuStage, seconds: number) {
  const frame = new Float32Array(16)
  const previous = stage.buffer(frame.byteLength)
  stage.prepare = (values, time) => {
    frame.set(values)
    frame[2] = time - seconds
    previous.write(frame)
  }
  return previous.view
}

/** Keep the original 8-bit color and depth-in-alpha targets and submit all passes together. */
export async function fullscreen(stage: GpuStage, { fragment, post, historySeconds, volume }: ScreenProgram):
  Promise<Resize<GPUTextureView, Layer>> {
  const [scene, lens] = await Promise.all([
    stage.pipeline(fragment, post ? { color: 'rgba8unorm' } : {}),
    post ? stage.pipeline(post) : undefined,
  ])
  const frame = { buffer: stage.uniform }
  const inputs: GPUBindingResource[] = []
  if (volume) {
    const { volumeData } = await import('../../gl/volume.js')
    const { spec, sampling, pixels } = volumeData(volume)
    inputs.push(stage.texture(spec).update(pixels), stage.sampler(sampling))
  }
  const current = [scene(frame, ...inputs)]
  if (!lens) return () => paint => paint('screen', current)
  const past = historySeconds ? [scene(history(stage, historySeconds), ...inputs)] : undefined
  return (width, height) => {
    const color = stage.target(width, height, 'rgba8unorm')
    const previous = past && stage.target(width, height, 'rgba8unorm')
    const finish = [previous ? lens(frame, color, stage.linear, previous) : lens(frame, color, stage.linear)]
    return paint => {
      paint(color, current)
      if (past && previous) paint(previous, past)
      paint('screen', finish)
    }
  }
}
