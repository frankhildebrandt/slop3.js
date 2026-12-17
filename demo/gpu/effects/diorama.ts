import { vertexFetch, vertexField } from './vertex-field.js'
import { miniatureLight, pigment } from './miniature-light.js'
import type { Compose } from './stage.js'

/** Render two float4 records per corner over a full-screen sky, with the same depth test in both APIs. */
export function diorama(build: () => number[], background: string, material: string): Compose {
  return async stage => {
    const corners = build()
    const field = vertexField(stage, corners)
    const color = 'rgba16float'
    const [sky, geometry, light] = await Promise.all([
      stage.layer(pigment + background, { color, depth: 'read' }),
      stage.layer(vertexFetch + pigment + material, { color, depth: 'write', mesh: { vertices: corners.length / 8, instances: 1 } }),
      miniatureLight(stage),
    ])
    return light([sky(), geometry(field.view)])
  }
}
