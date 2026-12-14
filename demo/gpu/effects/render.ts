import { paint, Stage, type Compose } from './stage.js'
import type { Program, GpuScene } from './scenes.js'

export interface Frame {
  time: number
  travel: number
  look: [number, number]
  values: number[]
  focus?: number
}

/** Single full-screen material, with an optional second pass over linear color and depth. */
function surface(program: Program): Compose {
  return async stage => {
    const [layer, combine] = await Promise.all([
      stage.layer(program.fragment, program.post ? { color: 'rgba16float', depth: 'write' } : {}),
      program.post && stage.layer(program.post),
    ])
    const sampler = stage.device.createSampler({
      minFilter: 'linear', magFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat',
    })
    const base = program.texture ? layer(stage.input(program.texture(stage.device)), sampler) : layer()
    return (w, h) => {
      if (!combine) return (encoder, output) => paint(encoder, output, [base])
      const color = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
      const post = combine(color, depth)
      return (encoder, output) => {
        paint(encoder, color, [base], depth)
        paint(encoder, output, [post])
      }
    }
  }
}

/** Load only the selected composition and invalidate temporal data on resize, seek and cut. */
export async function landscape(device: GPUDevice, context: GPUCanvasContext, scene: GpuScene, signal?: AbortSignal) {
  const { default: program } = await scene.load()
  signal?.throwIfAborted()
  const stage = new Stage(device, scene.title)
  const compose = typeof program === 'function' ? program : surface(program)
  let resize: Awaited<ReturnType<Compose>>
  try {
    resize = await compose(stage)
    signal?.throwIfAborted()
  } catch (error) {
    stage.dispose()
    throw error
  }
  const values = new Float32Array(16)
  let render: ReturnType<typeof resize> | undefined

  function submit(frame: Frame, time: number, start: boolean) {
    values[12] = start ? time : values[2]
    values[13] = start ? frame.travel : values[3]
    values[14] = start ? 0 : 1
    values[15] = Math.max(0, time - values[12])
    values[2] = time
    values[3] = frame.travel
    values.set(frame.look, 4)
    values[6] = frame.focus ?? 0
    for (let i = 0; i < frame.values.length; i++) values[8 + i] = frame.values[i] * .01
    stage.prepare?.(values)
    device.queue.writeBuffer(stage.uniform, 0, values)
    const encoder = device.createCommandEncoder()
    render!(encoder, context.getCurrentTexture().createView())
    device.queue.submit([encoder.finish()])
  }

  function draw(frame: Frame) {
    const { width, height } = context.canvas
    const changed = !render || values[0] !== width || values[1] !== height
    if (changed) {
      if (!render) context.configure({ device, format: stage.format })
      stage.release()
      values[0] = width
      values[1] = height
      render = resize(width, height)
    }
    const reset = changed || frame.time - values[2] < .0001 || frame.time - values[2] > .15 ||
      Math.abs(frame.travel - values[3]) > .1
    if (scene.history && reset) submit(frame, frame.time - 1 / 30, true)
    submit(frame, frame.time, reset && !scene.history)
  }

  function release() {
    if (!render) return
    stage.release()
    render = undefined
    context.unconfigure()
  }

  return { draw, release, dispose() { release(); stage.dispose() } }
}
