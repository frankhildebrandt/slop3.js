import type { Compose, Inputs } from './stage.js'
import { miniatureLight, pigment } from './miniature-light.js'
import { vertexFetch, vertexField } from './vertex-field.js'
import { metal } from './metal.js'
import { paint } from './paint.js'

export type Animation = () => (data: Float32Array, settings: Float32Array, time: number) => void

/** Feed both rendering paths from a small uniform block. Every entry is a complete float4. */
function playback<R>(stage: Inputs<R>, rows: number, animation: Animation) {
  const values = new Float32Array(rows * 4)
  const block = stage.buffer(values.byteLength)
  const tick = animation()
  stage.prepare = (settings, time) => {
    tick(values, settings, time)
    block.write(values)
  }
  return block.view
}

const read = (rows: number, binding: number) => `
  struct Motion { data: array<vec4f, ${rows}> }
  @group(0) @binding(${binding}) var<uniform> motion: Motion;
`

/** Render a miniature against a full-screen background. Both share the same simulation result. */
export function display(rows: number, animation: Animation, sky: string, sculpt: () => number[], subject: string): Compose {
  return async stage => {
    const clock = playback(stage, rows, animation)
    const shape = sculpt()
    const { view } = vertexField(stage, shape)
    const color = 'rgba16float'
    const [base, object, light] = await Promise.all([
      stage.layer(read(rows, 1) + pigment + sky, { color, depth: 'read' }),
      stage.layer(vertexFetch + paint + metal + read(rows, 2) + pigment + subject,
        { color, depth: 'write', mesh: { vertices: shape.length / 8, instances: 1 } }),
      miniatureLight(stage),
    ])
    return light([base(clock), object(view, clock)])
  }
}
