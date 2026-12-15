import { vertexFetch, vertexField } from './vertex-field.js'
import type { Compose } from './stage.js'

/** Render two float4 records per corner over a full-screen sky, with the same depth test in both APIs. */
export function diorama(build: () => number[], background: string, material: string): Compose {
  return async stage => {
    const corners = build()
    const field = vertexField(stage, corners)
    const [sky, geometry] = await Promise.all([
      stage.layer(background, { depth: 'read' }),
      stage.layer(vertexFetch + material, { depth: 'write', mesh: { vertices: corners.length / 8, instances: 1 } }),
    ])
    const layers = [sky(), geometry(field.view)]
    return (width, height) => {
      const depth = stage.target(width, height, 'depth32float')
      return paint => paint('screen', layers, depth)
    }
  }
}
