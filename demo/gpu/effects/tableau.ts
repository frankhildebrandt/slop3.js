import { instanceField } from './vertex-field.js'
import type { Compose } from './stage.js'

type Build = () => { model: number[], instances: number[] }

/** Instance a four-float vertex template using eight values per placement. */
export function tableau(build: Build, background: string, material: string): Compose {
  return async stage => {
    const { model, instances } = build()
    const field = instanceField(stage, model, instances)
    const [sky, subject] = await Promise.all([
      stage.layer(background, { depth: 'read' }),
      stage.layer(field.source + material, { depth: 'write', mesh: field.mesh }),
    ])
    const layers = [sky(), subject(field.view)]
    return (width, height) => {
      const depth = stage.target(width, height, 'depth32float')
      return paint => paint('screen', layers, depth)
    }
  }
}
