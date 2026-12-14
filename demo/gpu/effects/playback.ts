import { input, type Compose, type Draw, type Resize } from './stage.js'
import type { Program, Scene } from './scenes.js'

export interface Frame {
  time: number
  travel: number
  look: [number, number]
  values: number[]
  focus?: number
}

/** Single full-screen material, with an optional second pass over linear color and depth. */
export function composition(program: Program | Compose): Compose {
  if (typeof program === 'function') return program
  return async stage => {
    const [layer, combine] = await Promise.all([
      stage.layer(program.fragment, program.post ? { color: 'rgba16float', depth: 'write' } : {}),
      program.post && stage.layer(program.post),
    ])
    const sampler = stage.sampler({
      minFilter: 'linear', magFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat',
    })
    const base = program.texture ? layer(input(stage, program.texture()), sampler) : layer()
    return (w, h) => {
      if (!combine) return paint => paint('screen', [base])
      const color = stage.target(w, h), depth = stage.target(w, h, 'depth32float')
      const post = combine(color, depth)
      return paint => {
        paint(color, [base], depth)
        paint('screen', [post])
      }
    }
  }
}

interface Playback<T, L> {
  prepare?: (values: Float32Array, seconds: number) => void
  submit(values: Float32Array<ArrayBuffer>, render: Draw<T, L>): void
  begin(): void
  release(): void
  end(): void
  dispose(): void
}

/** Keep simulation, camera cuts and history invalidation identical on both backends. */
export function playback<T, L>(canvas: { width: number, height: number }, scene: Scene, stage: Playback<T, L>, resize: Resize<T, L>) {
  const values = new Float32Array(16)
  values[7] = 1
  let render: Draw<T, L> | undefined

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
    stage.prepare?.(values, time)
    stage.submit(values, render!)
  }

  function draw(frame: Frame) {
    const { width, height } = canvas
    const changed = !render || values[0] !== width || values[1] !== height
    if (changed) {
      if (!render) stage.begin()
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
    stage.end()
  }

  return { draw, release, dispose() { release(); stage.dispose() } }
}
